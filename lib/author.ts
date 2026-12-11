import { currentUser } from "@clerk/nextjs/server";

// The name shown next to a question or comment.
export async function getAuthorName() {
  const user = await currentUser();
  return (
    user?.fullName ||
    user?.username ||
    user?.primaryEmailAddress?.emailAddress.split("@")[0] || // don't show the full email
    "Anonymous"
  );
}
