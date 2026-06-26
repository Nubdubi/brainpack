import Image from "next/image";

export const revalidate = 60;
export const metadata = { title: "Production Next.js" };

export default function Page() {
  return <Image src="/logo.png" alt="Logo" width={64} height={64} />;
}
