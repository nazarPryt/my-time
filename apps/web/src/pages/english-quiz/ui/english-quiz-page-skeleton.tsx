import { HubSkeleton } from '@/features/english-quiz'
import { EnglishQuizLayout } from './english-quiz-layout'

export function EnglishQuizPageSkeleton() {
	return (
		<EnglishQuizLayout>
			<HubSkeleton />
		</EnglishQuizLayout>
	)
}
