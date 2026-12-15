import "@fontsource-variable/manrope";
import "./globals.css";
import Notifications from "@/components/Notifications";
export const metadata = {
  title: "SkillLoop — Trade skills, not money.",
  description: "Find a student to learn with and share what you know.",
};
export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>
        <Notifications>{children}</Notifications>
      </body>
    </html>
  );
}
