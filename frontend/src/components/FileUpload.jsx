import { useState } from 'react';
import axios from 'axios';

const FileUpload = ({ setIcpData, setLoading, loading }) => {
  const [file, setFile] = useState(null);
  const [previewData, setPreviewData] = useState([]);
  const [uploadStatus, setUploadStatus] = useState('');

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      
      // Preview functionality for CSV files
      if (selectedFile.name.endsWith('.csv')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const text = e.target.result;
          const lines = text.split('\n');
          const headers = lines[0].split(',');
          const rows = lines.slice(1, 6).map(line => {
            const values = line.split(',');
            const row = {};
            headers.forEach((header, index) => {
              row[header.trim()] = values[index] ? values[index].trim() : '';
            });
            return row;
          });
          setPreviewData(rows);
        };
        reader.readAsText(selectedFile);
      }
      
      // Preview functionality for JSON files
      if (selectedFile.name.endsWith('.json')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const jsonData = JSON.parse(e.target.result);
            setPreviewData(jsonData.slice(0, 5));
          } catch (err) {
            console.error('Error parsing JSON:', err);
          }
        };
        reader.readAsText(selectedFile);
      }
    }
  };

  const handleUpload = async () => {
    if (!file) {
      alert('Please select a file first');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    try {
      setUploadStatus('Uploading...');
      await axios.post('http://localhost:8000/api/upload_leads', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      setUploadStatus('Upload successful! Generating ICP...');
      setLoading(true);
      
      // Now generate the ICP
      const icpResponse = await axios.post('http://localhost:8000/api/generate_icp');
      setIcpData(icpResponse.data);
      setUploadStatus('ICP generated successfully!');
    } catch (error) {
      console.error('Error uploading file:', error);
      setUploadStatus('Upload failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 h-full flex flex-col">
      <h2 className="text-2xl font-bold text-gray-800">Upload Lead Data</h2>
      
      <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 md:p-8 text-center flex-1 flex flex-col justify-center">
        <input 
          type="file" 
          accept=".csv,.json" 
          onChange={handleFileChange} 
          className="hidden" 
          id="file-upload"
        />
        <label 
          htmlFor="file-upload" 
          className="cursor-pointer flex flex-col items-center justify-center h-full"
        >
          <div className="bg-indigo-100 rounded-full p-4 mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
          </div>
          <p className="text-gray-700 font-medium mb-2">
            {file ? file.name : 'Click to upload CSV or JSON file'}
          </p>
          <p className="text-sm text-gray-500 max-w-md">
            Each lead should contain: Company Name, Industry, Employee Count, Revenue, Headquarters, Website URL
          </p>
        </label>
      </div>
      
      {previewData.length > 0 && (
        <div className="mt-4">
          <h3 className="text-lg font-semibold text-gray-800 mb-3">Data Preview</h3>
          <div className="overflow-x-auto rounded-lg border border-gray-200">
            <table className="min-w-full bg-white">
              <thead>
                <tr className="bg-gray-50">
                  {Object.keys(previewData[0]).map((header, index) => (
                    <th key={index} className="py-3 px-4 text-left text-sm font-medium text-gray-700 whitespace-nowrap">
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {previewData.map((row, rowIndex) => (
                  <tr key={rowIndex} className={rowIndex % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    {Object.values(row).map((value, colIndex) => (
                      <td key={colIndex} className="py-2 px-4 text-sm text-gray-700 border-t border-gray-200 max-w-xs truncate">
                        {value}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      
      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        <button
          onClick={handleUpload}
          disabled={loading || !file}
          className={`flex-1 py-3 px-4 rounded-lg font-medium text-white transition-all duration-200 ${
            loading || !file 
              ? 'bg-gray-400 cursor-not-allowed' 
              : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-md hover:shadow-lg transform hover:-translate-y-0.5'
          }`}
        >
          {loading ? (
            <span className="flex items-center justify-center">
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Processing...
            </span>
          ) : (
            'Generate ICP'
          )}
        </button>
      </div>
      
      {uploadStatus && (
        <div className={`p-4 rounded-lg ${uploadStatus.includes('successful') ? 'bg-green-100 text-green-800 border border-green-200' : uploadStatus.includes('failed') ? 'bg-red-100 text-red-800 border border-red-200' : 'bg-blue-100 text-blue-800 border border-blue-200'}`}>
          <div className="flex items-center">
            <svg className={`h-5 w-5 mr-2 ${uploadStatus.includes('successful') ? 'text-green-500' : uploadStatus.includes('failed') ? 'text-red-500' : 'text-blue-500'}`} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
            <span>{uploadStatus}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default FileUpload;