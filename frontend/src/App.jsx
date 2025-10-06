import { useState } from 'react'
import FileUpload from './components/FileUpload'
import EnhancedICPDisplay from './components/EnhancedICPDisplay'

function App() {
  const [icpData, setIcpData] = useState(null)
  const [loading, setLoading] = useState(false)

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 md:p-6">
      <div className="max-w-8xl mx-auto w-full">
        <header className="text-center py-6 md:py-8">
          <h1 className="text-3xl md:text-4xl font-bold text-indigo-800 mb-2">AI Ideal Customer Profile Generator</h1>
          <p className="text-gray-600 max-w-3xl mx-auto text-sm md:text-base">
            Upload your lead data to generate AI-powered insights about your ideal customers
          </p>
        </header>

        <main className="grid grid-cols-1 xl:grid-cols-2 gap-6 md:gap-8">
          <div className="bg-white rounded-xl shadow-lg p-5 md:p-6 h-full">
            <FileUpload setIcpData={setIcpData} setLoading={setLoading} loading={loading} />
          </div>
          
          <div className="bg-white rounded-xl shadow-lg p-5 md:p-6 h-full">
            <EnhancedICPDisplay icpData={icpData} loading={loading} />
          </div>
        </main>
        
        <footer className="text-center py-6 text-gray-500 text-sm">
          <p>AI ICP Generator - Transform static lead data into intelligent customer insights</p>
        </footer>
      </div>
    </div>
  )
}

export default App