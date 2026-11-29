import { HubSkeleton } from '@/features/english-quiz'
import { EnglishQuizLayout } from './english-quiz-layout'

/** Mirrors `EnglishQuizPage` while the remote loads. */
export function EnglishQuizPageSkeleton() {
	return (
		<EnglishQuizLayout>
			<HubSkeleton />
		</EnglishQuizLayout>
	)
}
