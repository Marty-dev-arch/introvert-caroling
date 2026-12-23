import { WishWall } from "@/components/wall/WishWall";
import { pageMetadata } from "@/lib/seo";
import "../realm.css";
import "../stage.css";
import "./wall.css";

export const metadata = pageMetadata({
  title: "Christmas Wish Wall", path: "/wish-wall",
  description: "Hang a Christmas wish on the tree. Read a stranger’s wish and send a little choir to their door.",
});

export default function WallPage() {
  return <WishWall />;
}
