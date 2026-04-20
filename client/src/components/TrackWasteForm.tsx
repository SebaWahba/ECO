import { useState } from "react";
import { trpc } from "@/lib/trpc";

export default function TrackWasteForm() {
  const mutation = trpc.resourceTracking.trackWaste.useMutation();

  const [wasteType, setWasteType] = useState("");
  const [quantity, setQuantity] = useState("");
  const [unit, setUnit] = useState("kg");

  const submit = async () => {
    await mutation.mutateAsync({
      wasteType,
      quantity,
      unit,
    });

    alert("Waste tracked!");
  };

  return (
    <div className="p-4 border space-y-2">
      <h2 className="font-bold">Track Waste</h2>

      <input
        className="border p-2 w-full"
        placeholder="Waste type"
        onChange={(e) => setWasteType(e.target.value)}
      />

      <input
        className="border p-2 w-full"
        placeholder="Quantity"
        onChange={(e) => setQuantity(e.target.value)}
      />

      <select
        className="border p-2 w-full"
        onChange={(e) => setUnit(e.target.value)}
      >
        <option value="kg">kg</option>
        <option value="L">liters</option>
      </select>

      <button
        className="bg-black text-white px-4 py-2"
        onClick={submit}
      >
        Submit
      </button>
    </div>
  );
}