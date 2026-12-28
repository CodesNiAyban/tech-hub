import { checkout } from "@/lib/billing";

export function POST(req: Request) {
  return checkout(req, "LIFETIME");
}
