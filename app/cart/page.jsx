import RfqCart from "@/components/cart/RfqCart";

export const metadata = {
  title: "RFQ Cart — Multi-Part Quote Builder",
  description: "Build a multi-part quote with no prices and no checkout. Submit every line as one RFQ and get quotes back within 15 minutes.",
};

export default function Page() {
  return <RfqCart />;
}
