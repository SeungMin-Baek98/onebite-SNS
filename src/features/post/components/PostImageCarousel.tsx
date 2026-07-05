import {
	Carousel,
	CarouselContent,
	CarouselItem
} from '@/components/ui/carousel';
import { MAX_IMAGE_WIDTH_PX } from '@/lib/constants';

type PostImageCarouselProps = {
	imageUrls: string[];
	type: 'FEED' | 'DETAIL';
	prioritizeImage: boolean;
	onImageClick: (index: number) => void;
};

export default function PostImageCarousel({
	imageUrls,
	type,
	prioritizeImage,
	onImageClick
}: PostImageCarouselProps) {
	return (
		<Carousel className="relative">
			<CarouselContent>
				{imageUrls.map((url, index) => (
					<CarouselItem className="basis-full sm:basis-1/3" key={url}>
						<div
							className="bg-muted/70 relative mx-auto aspect-square w-full overflow-hidden rounded-[1.35rem]"
							style={{ maxWidth: `${MAX_IMAGE_WIDTH_PX}px` }}>
							<img
								src={url}
								onClick={() => onImageClick(index)}
								alt={`게시 이미지 ${index + 1}`}
								fetchPriority={
									(prioritizeImage || type === 'DETAIL') && index === 0
										? 'high'
										: 'auto'
								}
								loading={
									(prioritizeImage || type === 'DETAIL') && index === 0
										? 'eager'
										: 'lazy'
								}
								decoding="async"
								className="h-full w-full object-cover"
							/>
						</div>
					</CarouselItem>
				))}
			</CarouselContent>
		</Carousel>
	);
}
