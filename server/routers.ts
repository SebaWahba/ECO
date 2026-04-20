import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import {
  createListing,
  getListings,
  getListingById,
  updateListing,
  deleteListing,
  createBid,
  getBidsForListing,
  getHighestBid,
  createChatMessage,
  getChatMessages,
  getConversations,
  markMessagesAsRead,
  getCollectionPoints,
  getCollectionPointById,
  createResourceTracking,
  getUserResourceTracking,
  getUserStats,
  updateUserStats,
  getOrCreateUserStats,
} from "./db";
import { invokeLLM } from "./_core/llm";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // MARKETPLACE ROUTERS
  marketplace: router({
    // Get all listings with optional filters
    getListings: publicProcedure
      .input(
        z.object({
          type: z.enum(["donate", "auction", "sell"]).optional(),
          category: z.string().optional(),
          search: z.string().optional(),
          limit: z.number().optional(),
          offset: z.number().optional(),
        })
      )
      .query(async ({ input }) => {
        const results = await getListings(input);
        return results;
      }),

    // Get single listing by ID
    getListingById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const listing = await getListingById(input.id);
        if (!listing) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Listing not found",
          });
        }
        return listing;
      }),

    // Create new listing
    createListing: protectedProcedure
      .input(
        z.object({
          title: z.string().min(1),
          description: z.string().optional(),
          category: z.enum([
            "electronics",
            "furniture",
            "clothing",
            "books",
            "toys",
            "sports",
            "kitchen",
            "garden",
            "other",
          ]),
          type: z.enum(["donate", "auction", "sell"]),
          price: z.string().optional(),
          startingBid: z.string().optional(),
          images: z.string().optional(),
          location: z.string().optional(),
          latitude: z.number().optional(),
          longitude: z.number().optional(),
          auctionEndTime: z.date().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const listing = await createListing({
          userId: ctx.user.id,
          title: input.title,
          description: input.description,
          category: input.category,
          type: input.type,
          price: input.price ? (parseFloat(input.price) as any) : null,
          startingBid: input.startingBid ? (parseFloat(input.startingBid) as any) : null,
          images: input.images,
          location: input.location,
          latitude: input.latitude,
          longitude: input.longitude,
          auctionEndTime: input.auctionEndTime,
          status: "active",
        });

        // Update user stats
        const stats = await getOrCreateUserStats(ctx.user.id);
        if (input.type === "donate") {
          await updateUserStats(ctx.user.id, {
            totalItemsDonated: (stats?.totalItemsDonated || 0) + 1,
          });
        } else if (input.type === "sell") {
          await updateUserStats(ctx.user.id, {
            totalItemsSold: (stats?.totalItemsSold || 0) + 1,
          });
        }

        return listing;
      }),

    // Update listing
    updateListing: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          title: z.string().optional(),
          description: z.string().optional(),
          category: z.string().optional(),
          price: z.string().optional(),
          status: z.enum(["active", "sold", "expired"]).optional(),
          images: z.string().optional(),
          location: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const listing = await getListingById(input.id);
        if (!listing) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Listing not found",
          });
        }

        if (listing.userId !== ctx.user.id) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "You can only update your own listings",
          });
        }

        const updateData: any = {};
        if (input.title) updateData.title = input.title;
        if (input.description) updateData.description = input.description;
        if (input.category) updateData.category = input.category;
        if (input.price) updateData.price = parseFloat(input.price);
        if (input.status) updateData.status = input.status;
        if (input.images) updateData.images = input.images;
        if (input.location) updateData.location = input.location;

        return updateListing(input.id, updateData);
      }),

    // Delete listing
    deleteListing: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        const listing = await getListingById(input.id);
        if (!listing) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Listing not found",
          });
        }

        if (listing.userId !== ctx.user.id) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "You can only delete your own listings",
          });
        }

        return deleteListing(input.id);
      }),
  }),

  // BIDDING ROUTERS
  bidding: router({
    // Get bids for a listing
    getBidsForListing: publicProcedure
      .input(z.object({ listingId: z.number() }))
      .query(async ({ input }) => {
        return getBidsForListing(input.listingId);
      }),

    // Get highest bid for a listing
    getHighestBid: publicProcedure
      .input(z.object({ listingId: z.number() }))
      .query(async ({ input }) => {
        return getHighestBid(input.listingId);
      }),

    // Place a bid
    placeBid: protectedProcedure
      .input(
        z.object({
          listingId: z.number(),
          amount: z.string(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const listing = await getListingById(input.listingId);
        if (!listing) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Listing not found",
          });
        }

        if (listing.type !== "auction") {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Can only bid on auction listings",
          });
        }

        const bidAmount = parseFloat(input.amount);
        const currentBid = listing.currentBid ? parseFloat(listing.currentBid.toString()) : 0;
        const minimumBid = listing.startingBid ? parseFloat(listing.startingBid.toString()) : 0;

        if (bidAmount <= currentBid || bidAmount < minimumBid) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Bid amount must be higher than current bid",
          });
        }

        const bid = await createBid({
          listingId: input.listingId,
          userId: ctx.user.id,
          amount: bidAmount as any,
        });

        // Update listing current bid
        await updateListing(input.listingId, {
          currentBid: bidAmount as any,
        });

        return bid;
      }),
  }),

  // CHAT ROUTERS
  chat: router({
    // Get messages between two users
    getMessages: protectedProcedure
      .input(
        z.object({
          otherUserId: z.number(),
          limit: z.number().optional(),
        })
      )
      .query(async ({ input, ctx }) => {
        const messages = await getChatMessages(ctx.user.id, input.otherUserId, input.limit);
        await markMessagesAsRead(ctx.user.id, input.otherUserId);
        return messages;
      }),

    // Get conversations for current user
    getConversations: protectedProcedure.query(async ({ ctx }) => {
      return getConversations(ctx.user.id);
    }),

    // Send message
    sendMessage: protectedProcedure
      .input(
        z.object({
          receiverId: z.number(),
          content: z.string().min(1),
        })
      )
      .mutation(async ({ input, ctx }) => {
        return createChatMessage({
          senderId: ctx.user.id,
          receiverId: input.receiverId,
          content: input.content,
          isRead: false,
        });
      }),
  }),

  // MAPS ROUTERS
  maps: router({
    // Get all collection points
    getCollectionPoints: publicProcedure.query(async () => {
      return getCollectionPoints();
    }),

    // Get single collection point
    getCollectionPointById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return getCollectionPointById(input.id);
      }),
  }),

  // RESOURCE TRACKING ROUTERS
  resourceTracking: router({
    // Track waste
    trackWaste: protectedProcedure
      .input(
        z.object({
          wasteType: z.string(),
          quantity: z.string(),
          unit: z.string(),
          carbonSaved: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const tracking = await createResourceTracking({
          userId: ctx.user.id,
          wasteType: input.wasteType,
          quantity: parseFloat(input.quantity) as any,
          unit: input.unit,
          carbonSaved: input.carbonSaved ? (parseFloat(input.carbonSaved) as any) : null,
          points: Math.floor(parseFloat(input.quantity) * 10), // Simple points calculation
        });

        // Update user stats
        const stats = await getOrCreateUserStats(ctx.user.id);
        const currentWaste = stats?.totalWasteTracked ? parseFloat(stats.totalWasteTracked.toString()) : 0;
        const currentCarbon = stats?.totalCarbonSaved ? parseFloat(stats.totalCarbonSaved.toString()) : 0;
        const currentPoints = stats?.totalPoints || 0;
        
        const newTotal = currentWaste + parseFloat(input.quantity);
        const newCarbon = currentCarbon + (input.carbonSaved ? parseFloat(input.carbonSaved) : 0);
        const newPoints = currentPoints + Math.floor(parseFloat(input.quantity) * 10);

        await updateUserStats(ctx.user.id, {
          totalWasteTracked: newTotal as any,
          totalCarbonSaved: newCarbon as any,
          totalPoints: newPoints,
        });

        return tracking;
      }),

    // Get user's resource tracking
    getUserTracking: protectedProcedure.query(async ({ ctx }) => {
      return getUserResourceTracking(ctx.user.id);
    }),

    // Get user stats
    getUserStats: protectedProcedure.query(async ({ ctx }) => {
      return getOrCreateUserStats(ctx.user.id);
    }),
  }),

  // AI ASSISTANT ROUTERS
  aiAssistant: router({
    // Classify waste using LLM
    classifyWaste: protectedProcedure
      .input(
        z.object({
          description: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content:
                "You are an expert waste classification assistant. Classify the waste described and provide disposal recommendations.",
            },
            {
              role: "user",
              content: `Classify this waste and provide disposal recommendations: ${input.description}`,
            },
          ],
        });

        return {
          classification: response.choices[0]?.message.content || "",
        };
      }),

    // Get sustainability tips using LLM
    getSustainabilityTips: publicProcedure
      .input(
        z.object({
          topic: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const topic = input.topic || "general sustainability";
        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content:
                "You are an environmental sustainability expert. Provide practical, actionable tips for reducing waste and living sustainably.",
            },
            {
              role: "user",
              content: `Provide 5 practical sustainability tips about: ${topic}`,
            },
          ],
        });

        return {
          tips: response.choices[0]?.message.content || "",
        };
      }),

    // Chat with AI assistant
    chatWithAssistant: protectedProcedure
      .input(
        z.object({
          message: z.string(),
          context: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const systemPrompt = input.context
          ? `You are an EcoCycle AI Assistant helping users with waste management and sustainability. Context: ${input.context}`
          : "You are an EcoCycle AI Assistant helping users with waste management and sustainability.";

        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content: systemPrompt,
            },
            {
              role: "user",
              content: input.message,
            },
          ],
        });

        return {
          response: response.choices[0]?.message.content || "",
        };
      }),
  }),
});

export type AppRouter = typeof appRouter;
