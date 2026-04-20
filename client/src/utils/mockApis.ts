// Mock API integrations for OpenAI/Gemini, Twilio, and Stripe

export interface AISuggestion {
  type: 'reduction' | 'reuse' | 'recycle';
  title: string;
  description: string;
  impact: string;
}

// Mock OpenAI/Gemini integration for waste reduction suggestions
export async function getWasteReductionSuggestions(
  resourceType: string,
  wasteAmount: number
): Promise<AISuggestion[]> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000));

  const suggestions: Record<string, AISuggestion[]> = {
    food: [
      {
        type: 'reduction',
        title: 'Meal Planning',
        description: 'Plan your weekly meals to buy only what you need and reduce food waste by up to 30%.',
        impact: 'Save $150/month',
      },
      {
        type: 'reuse',
        title: 'Composting',
        description: 'Start a compost bin for food scraps. Turn waste into nutrient-rich soil for plants.',
        impact: 'Reduce waste by 40%',
      },
      {
        type: 'recycle',
        title: 'Food Donation',
        description: 'Donate unopened, non-perishable items to local food banks before expiration.',
        impact: 'Help 5 families/month',
      },
    ],
    water: [
      {
        type: 'reduction',
        title: 'Low-Flow Fixtures',
        description: 'Install low-flow showerheads and faucets to reduce water consumption by 50%.',
        impact: 'Save 3000 gal/month',
      },
      {
        type: 'reuse',
        title: 'Greywater System',
        description: 'Reuse water from washing machines and showers for garden irrigation.',
        impact: 'Reuse 40% of water',
      },
      {
        type: 'recycle',
        title: 'Rainwater Harvesting',
        description: 'Collect rainwater for outdoor use and reduce dependence on tap water.',
        impact: 'Save $50/month',
      },
    ],
    material: [
      {
        type: 'reduction',
        title: 'Buy in Bulk',
        description: 'Purchase items in bulk with reusable containers to reduce packaging waste.',
        impact: 'Reduce waste by 60%',
      },
      {
        type: 'reuse',
        title: 'Upcycling Projects',
        description: 'Transform old materials into new useful items through creative DIY projects.',
        impact: 'Save $200/year',
      },
      {
        type: 'recycle',
        title: 'E-Waste Programs',
        description: 'Properly recycle electronics through certified e-waste facilities.',
        impact: 'Prevent toxic waste',
      },
    ],
  };

  return suggestions[resourceType] || suggestions.material;
}

// Mock Twilio integration for SMS notifications
export interface NotificationResult {
  success: boolean;
  messageId: string;
  message: string;
}

export async function sendSMSNotification(
  phoneNumber: string,
  message: string
): Promise<NotificationResult> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));

  // Mock successful response
  return {
    success: true,
    messageId: `SM${Math.random().toString(36).substr(2, 9)}`,
    message: `SMS sent to ${phoneNumber}: ${message}`,
  };
}

export function mockNotifications() {
  return {
    pickupScheduled: (date: string) => 
      `Your pickup has been scheduled for ${date}. Our team will arrive between 9AM-12PM.`,
    pickupCollected: () => 
      `Your items have been collected! Track the recycling progress in your dashboard.`,
    recyclingComplete: (itemCount: number) => 
      `Great news! ${itemCount} items have been successfully recycled and remanufactured.`,
    auctionWon: (itemName: string, amount: number) => 
      `Congratulations! You won the auction for "${itemName}" at $${amount}.`,
    donationConfirmed: (itemName: string) => 
      `Thank you! Your donation of "${itemName}" has been confirmed and will help others.`,
  };
}

// Mock Stripe integration for payments
export interface PaymentIntent {
  id: string;
  amount: number;
  currency: string;
  status: 'succeeded' | 'pending' | 'failed';
  clientSecret: string;
}

export async function createPaymentIntent(
  amount: number,
  currency: string = 'usd'
): Promise<PaymentIntent> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 800));

  return {
    id: `pi_${Math.random().toString(36).substr(2, 16)}`,
    amount,
    currency,
    status: 'succeeded',
    clientSecret: `pi_${Math.random().toString(36).substr(2, 16)}_secret_${Math.random().toString(36).substr(2, 16)}`,
  };
}

export async function processAuctionPayment(
  itemId: string,
  bidAmount: number
): Promise<{ success: boolean; paymentId: string }> {
  const payment = await createPaymentIntent(bidAmount * 100); // Convert to cents
  
  return {
    success: payment.status === 'succeeded',
    paymentId: payment.id,
  };
}

export async function processSalePayment(
  itemId: string,
  price: number
): Promise<{ success: boolean; paymentId: string }> {
  const payment = await createPaymentIntent(price * 100); // Convert to cents
  
  return {
    success: payment.status === 'succeeded',
    paymentId: payment.id,
  };
}
