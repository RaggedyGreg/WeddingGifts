type GiftImageProps = {
  imageUrl: string;
  name: string;
};

export function GiftImage({ imageUrl, name }: GiftImageProps) {
  return (
    <img src={imageUrl} alt={name} loading="lazy" className="aspect-[3/2] w-full object-cover" />
  );
}
