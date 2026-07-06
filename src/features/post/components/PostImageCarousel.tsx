import {
	Carousel,
	CarouselContent,
	CarouselItem,
	CarouselNext,
	CarouselPrevious
} from '@/components/ui/carousel';
import PostImage from './PostImage';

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
					<CarouselItem className="basis-full sm:basis-1/3" key={`${url}-${index}`}>
						<PostImage
							url={url}
							index={index}
							type={type}
							prioritizeImage={prioritizeImage}
							onImageClick={onImageClick}
						/>
					</CarouselItem>
				))}
			</CarouselContent>
			<CarouselPrevious className="left-2 border-none bg-white/70 shadow-sm backdrop-blur-sm hover:bg-white/90 dark:bg-black/40 dark:hover:bg-black/60" />
			<CarouselNext className="right-2 border-none bg-white/70 shadow-sm backdrop-blur-sm hover:bg-white/90 dark:bg-black/40 dark:hover:bg-black/60" />
		</Carousel>
	);
}
