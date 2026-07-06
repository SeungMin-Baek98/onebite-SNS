import { MAX_IMAGE_WIDTH_PX } from '@/lib/constants';

type PostImageProps = {
	url: string;
	index: number;
	type: 'FEED' | 'DETAIL';
	prioritizeImage: boolean;
	onImageClick: (index: number) => void;
};

export default function PostImage({
	url,
	index,
	type,
	prioritizeImage,
	onImageClick
}: PostImageProps) {
	const shouldPrioritizeImage =
		(prioritizeImage || type === 'DETAIL') && index === 0;

	return (
		<div
			className="bg-muted/70 relative mx-auto aspect-square w-full overflow-hidden rounded-[1.35rem]"
			style={{ maxWidth: `${MAX_IMAGE_WIDTH_PX}px` }}>
			<img
				src={url}
				onClick={() => onImageClick(index)}
				alt={`게시 이미지 ${index + 1}`}
				fetchPriority={shouldPrioritizeImage ? 'high' : 'auto'}
				loading={shouldPrioritizeImage ? 'eager' : 'lazy'}
				decoding="async"
				className="h-full w-full object-cover"
			/>
		</div>
	);
}
