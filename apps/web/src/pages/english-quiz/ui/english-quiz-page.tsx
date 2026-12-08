import {
	ENGLISH_QUIZ_TEST_IDS,
	EnglishQuizRemote,
	LastResultCard,
	useEnglishQuizHost,
} from '@/features/english-quiz'
import { EnglishQuizLayout } from './english-quiz-layout'

export function EnglishQuizPage() {
	const { remoteProps, lastResult } = useEnglishQuizHost()

	return (
		<EnglishQuizLayout testId={ENGLISH_QUIZ_TEST_IDS.page}>
			<LastResultCard result={lastResult} />
			<EnglishQuizRemote {...remoteProps} />
		</EnglishQuizLayout>
	)
}
