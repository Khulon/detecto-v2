import { redirect } from "next/navigation";

/** Unknown addresses go to the game, as on the original site. */
export default function NotFound() {
  redirect("/");
}
