import Image from "next/image";

// Portrait crops keep the original 941px height for the full-screen reveal.
const portrait: Record<string,string> = {
  "/experience/courtyard-house.webp":"/compact/courtyard.webp",
  "/projects/arcade.webp":"/compact/arcade.webp",
  "/projects/loft.webp":"/compact/loft.webp",
  "/contact/neem-wide.webp":"/compact/stone.webp",
};

type Photo = { src:string; alt:string; className?:string; eager?:boolean };

export default function ProjectPicture({src, alt, className, eager=false}:Photo) {
  return (
    <picture style={{ position:"absolute", inset:0, display:"block" }}>
      {portrait[src] && <source media="(max-width: 800px) and (orientation: portrait)" srcSet={portrait[src]} />}
      <Image src={src} alt={alt} className={className} unoptimized fill draggable={false}
        loading={eager ? "eager" : "lazy"}/>
    </picture>
  );
}
