import Header from '../components/Header'
import PromptPage from '../pages/PromptPage'

export default function App() {
  return (
    <div className="app">
      <Header />
      <main className="app-main">
        <PromptPage />
      </main>
    </div>
  )
}
