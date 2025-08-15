import { useState } from 'react'
import './App.css'

interface QueryResponse {
  sql?: string
  rows?: any[]
  error?: string
}

function App() {
  const [prompt, setPrompt] = useState('')
  const [mode, setMode] = useState<'direct' | 'react'>('direct')
  const [loading, setLoading] = useState(false)
  const [response, setResponse] = useState<QueryResponse | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!prompt.trim()) return

    setLoading(true)
    setResponse(null)

    try {
      const res = await fetch('http://localhost:3000/api/query', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt, mode: mode === 'direct' ? undefined : mode }),
      })

      const data = await res.json()
      setResponse(data)
    } catch (error) {
      setResponse({ error: 'Failed to connect to server' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container">
      <h1>SQL AI Challenge</h1>
      <p>Ask questions about your database in natural language</p>
      
      <form onSubmit={handleSubmit} className="query-form">
        <div className="mode-selection">
          <label className="mode-label">Query Mode:</label>
          <div className="radio-group">
            <label className="radio-option">
              <input
                type="radio"
                value="direct"
                checked={mode === 'direct'}
                onChange={(e) => setMode(e.target.value as 'direct' | 'react')}
              />
              <div>
                <span>Direct</span>
                <small className="mode-description">Simple SQL generation</small>
              </div>
            </label>
            <label className="radio-option">
              <input
                type="radio"
                value="react"
                checked={mode === 'react'}
                onChange={(e) => setMode(e.target.value as 'direct' | 'react')}
              />
              <div>
                <span>ReAct</span>
                <small className="mode-description">Complex reasoning with multiple steps</small>
              </div>
            </label>
          </div>
        </div>
        
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Enter your question here... (e.g., How many contacts are in the database?)"
          rows={4}
          className="prompt-textarea"
        />
        <button 
          type="submit" 
          disabled={loading || !prompt.trim()}
          className="submit-button"
        >
          {loading ? 'Processing...' : 'Submit'}
        </button>
      </form>

      {response && (
        <div className="response-section">
          {response.error ? (
            <div className="error">
              <h3>Error:</h3>
              <p>{response.error}</p>
            </div>
          ) : (
            <>
              {response.sql && (
                <div className="sql-section">
                  <h3>Generated SQL:</h3>
                  <pre className="sql-code">{response.sql}</pre>
                </div>
              )}
              
              {response.rows && (
                <div className="result-section">
                  <h3>Results:</h3>
                  <pre className="result-data">{JSON.stringify(response.rows, null, 2)}</pre>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}

export default App
