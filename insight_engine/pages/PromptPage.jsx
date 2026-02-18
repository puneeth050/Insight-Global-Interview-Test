import { useSelector } from 'react-redux'
import { useSubmitPromptMutation } from '../store/promptApi'
import { selectLastResponse } from '../store/promptSlice'
import Card from '../components/Card'
import PromptForm from '../components/PromptForm'
import Banner from '../components/Banner'
import ResultsPanel from '../components/ResultsPanel'

export default function PromptPage() {
  const [, { error: apiError, isLoading }] = useSubmitPromptMutation({
    fixedCacheKey: 'shared-prompt-submit',
  })
  const lastResponse = useSelector(selectLastResponse)

  const isClarification = lastResponse?.status === 'NEEDS_CLARIFICATION'
  const isSuccess       = lastResponse?.status === 'SUCCESS'

  return (
    <div>
      <Card title="Submit Prompt">
        <PromptForm />
      </Card>

      {apiError && !isLoading && (
        <Banner
          variant="error"
          title={apiError.error ?? 'Request Failed'}
          message={apiError.message}
        />
      )}

      {!apiError && isClarification && (
        <Banner
          variant="clarification"
          title="More detail needed"
          message={lastResponse.message}
        />
      )}

      {!apiError && isSuccess && (
        <Card title="Insights">
          <ResultsPanel />
        </Card>
      )}
    </div>
  )
}
