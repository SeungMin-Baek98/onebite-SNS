import {
	Carousel,
	CarouselContent,
	CarouselItem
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
		</Carousel>
	);
}
