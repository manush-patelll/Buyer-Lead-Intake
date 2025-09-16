'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { validateCSVFile, CsvImportResult, CsvImportError } from '@/lib/services/csv';

export function CSVImport() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<CsvImportResult | null>(null);
  const [error, setError] = useState('');

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setSelectedFile(file || null);
    setResult(null);
    setError('');

    if (file) {
      const validation = validateCSVFile(file);
      if (validation) {
        setError(validation);
        setSelectedFile(null);
      }
    }
  };

  const handleImport = async () => {
    if (!selectedFile) {
      setError('Please select a CSV file');
      return;
    }

    setImporting(true);
    setError('');

    try {
      const user = JSON.parse(localStorage.getItem('demo_user') || 'null');
      if (!user) {
        throw new Error('Authentication required');
      }

      const formData = new FormData();
      formData.append('file', selectedFile);

      const response = await fetch('/api/buyers/import', {
        method: 'POST',
        headers: {
          'x-demo-user': JSON.stringify(user),
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `HTTP ${response.status}`);
      }

      setResult(data);

      if (data.success && data.imported > 0) {
        // Auto-redirect to buyers list after successful import
        setTimeout(() => {
          router.push('/buyers?imported=true');
        }, 3000);
      }

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Import failed');
    } finally {
      setImporting(false);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setResult(null);
    setError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const downloadTemplate = async () => {
    try {
      const response = await fetch('/api/buyers/template');
      
      if (!response.ok) {
        throw new Error('Failed to download template');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'buyers-template.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert('Failed to download template');
    }
  };

  const renderError = (error: CsvImportError) => (
    <div key={`${error.row}`} className="bg-red-50 border border-red-200 rounded p-3">
      <div className="font-medium text-red-800 mb-1">
        Row {error.row}: {error.errors.length} error(s)
      </div>
      <ul className="text-sm text-red-700 space-y-1">
        {error.errors.map((err, index) => (
          <li key={index}>• {err}</li>
        ))}
      </ul>
      {error.data && (
        <details className="mt-2">
          <summary className="text-xs text-red-600 cursor-pointer">Show data</summary>
          <pre className="text-xs bg-red-100 p-2 rounded mt-1 overflow-x-auto">
            {JSON.stringify(error.data, null, 2)}
          </pre>
        </details>
      )}
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Instructions */}
      <Card>
        <CardHeader>
          <CardTitle>CSV Import Instructions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="prose prose-sm max-w-none">
            <h4>Before importing:</h4>
            <ol>
              <li>Download the template CSV file to see the required format</li>
              <li>Prepare your data with the correct column headers and values</li>
              <li>Ensure your CSV file has no more than 200 rows</li>
              <li>File size should be less than 5MB</li>
            </ol>
            
            <h4>Required columns:</h4>
            <p>fullName, phone, city, propertyType, purpose, timeline, source</p>
            
            <h4>Optional columns:</h4>
            <p>email, bhk, budgetMin, budgetMax, notes, tags, status</p>
          </div>
          
          <div className="flex gap-4">
            <Button onClick={downloadTemplate} variant="outline">
              📥 Download Template
            </Button>
            <Link href="/buyers">
              <Button variant="outline">📋 View Example Data</Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* File Upload */}
      <Card>
        <CardHeader>
          <CardTitle>Select CSV File</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleFileSelect}
              className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-medium file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
              aria-describedby={error ? 'file-error' : undefined}
            />
            
            {selectedFile && (
              <div className="mt-2 text-sm text-muted-foreground">
                Selected: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
              </div>
            )}
          </div>

          {error && (
            <div id="file-error" className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <div className="flex gap-4">
            <Button
              onClick={handleImport}
              disabled={!selectedFile || importing}
              className="flex-1 sm:flex-initial"
            >
              {importing ? 'Importing...' : 'Import CSV'}
            </Button>
            
            {(selectedFile || result) && (
              <Button
                variant="outline"
                onClick={handleReset}
                disabled={importing}
              >
                Reset
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Import Results */}
      {result && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Import Results
              {result.success ? (
                <span className="text-green-600">✓</span>
              ) : (
                <span className="text-red-600">✗</span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded">
                <div className="text-2xl font-bold text-blue-600">{result.totalRows}</div>
                <div className="text-sm text-blue-800">Total Rows</div>
              </div>
              
              <div className="text-center p-4 bg-green-50 rounded">
                <div className="text-2xl font-bold text-green-600">{result.imported}</div>
                <div className="text-sm text-green-800">Successfully Imported</div>
              </div>
              
              <div className="text-center p-4 bg-red-50 rounded">
                <div className="text-2xl font-bold text-red-600">{result.errors.length}</div>
                <div className="text-sm text-red-800">Errors</div>
              </div>
            </div>

            {result.success && result.imported > 0 && (
              <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
                🎉 Successfully imported {result.imported} buyer(s)! 
                {result.imported > 0 && (
                  <span> You'll be redirected to the buyers list shortly...</span>
                )}
              </div>
            )}

            {result.errors.length > 0 && (
              <div className="space-y-4">
                <h4 className="font-medium text-red-800">
                  Import Errors ({result.errors.length})
                </h4>
                <div className="max-h-96 overflow-y-auto space-y-3">
                  {result.errors.map(renderError)}
                </div>
              </div>
            )}

            {result.success && (
              <div className="flex gap-4 pt-4">
                <Link href="/buyers">
                  <Button>View All Buyers</Button>
                </Link>
                <Button variant="outline" onClick={handleReset}>
                  Import Another File
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}