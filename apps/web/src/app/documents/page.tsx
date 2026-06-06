'use client';

import { useState, useEffect, FormEvent } from 'react';
import DashboardShell from '@/components/DashboardShell';
import { documentApi } from '@/lib/api';
import { useAppStore } from '@/lib/store';
import { t } from '@/lib/i18n';

interface DocumentFile {
  id: string;
  docType: string;
  originalFilename: string;
  fileSizeKb: number;
  uploadedAt: string;
}

export default function DocumentsPage() {
  const { language } = useAppStore();
  const [documents, setDocuments] = useState<DocumentFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  
  // Modal states
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedDocType, setSelectedDocType] = useState('aadhaar');
  const [fileToUpload, setFileToUpload] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Document types metadata mapping
  const docTypesList = [
    { type: 'photo', label: t('docs.types.photo', language), icon: '👤', description: 'Recent passport size photograph' },
    { type: 'signature', label: t('docs.types.signature', language), icon: '✍️', description: 'Your scanned digital signature' },
    { type: 'aadhaar', label: t('docs.types.aadhaar', language), icon: '💳', description: 'Aadhaar Card (front & back)' },
    { type: 'marksheet_10th', label: t('docs.types.marksheet_10th', language), icon: '📜', description: 'Class 10 Board Marksheet' },
    { type: 'marksheet_12th', label: t('docs.types.marksheet_12th', language), icon: '📜', description: 'Class 12 Board Marksheet' },
    { type: 'degree', label: t('docs.types.degree', language), icon: '🎓', description: 'Graduation Degree / Diploma' },
    { type: 'income_certificate', label: t('docs.types.income_certificate', language), icon: '💰', description: 'Income Certificate (valid year)' },
    { type: 'caste_certificate', label: t('docs.types.caste_certificate', language), icon: '🏷️', description: 'Caste Certificate (if OBC/SC/ST/EWS)' },
    { type: 'domicile_certificate', label: t('docs.types.domicile_certificate', language), icon: '🏠', description: 'Domicile / Residence Certificate' },
    { type: 'other', label: t('docs.types.other', language), icon: '📁', description: 'Any other educational certificate' },
  ];

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    try {
      setLoading(true);
      const res = await documentApi.list();
      if (res.data.success) {
        setDocuments(res.data.data.documents || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getDocForType = (type: string) => {
    return documents.find((doc) => doc.docType === type);
  };

  // Drag and drop handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (file: File) => {
    setErrorMessage(null);
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    const maxSizeBytes = 2 * 1024 * 1024; // 2MB

    if (!allowedTypes.includes(file.type)) {
      setErrorMessage('Unsupported file format. Please upload PDF, JPEG, PNG, or WebP.');
      return;
    }
    if (file.size > maxSizeBytes) {
      setErrorMessage('File size exceeds 2MB limit.');
      return;
    }
    setFileToUpload(file);
  };

  const handleUploadSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!fileToUpload) return;
    setUploading(true);
    setErrorMessage(null);

    const formData = new FormData();
    formData.append('file', fileToUpload);
    formData.append('docType', selectedDocType);

    try {
      // If a document of this type already exists, delete it first to overwrite
      const existing = getDocForType(selectedDocType);
      if (existing) {
        await documentApi.delete(existing.id);
      }

      const res = await documentApi.upload(formData);
      if (res.data.success) {
        setShowUploadModal(false);
        setFileToUpload(null);
        // Reload docs list
        loadDocuments();
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.response?.data?.error?.message || 'Failed to upload document.');
    } finally {
      setUploading(false);
    }
  };

  const handlePreview = async (docId: string) => {
    try {
      const res = await documentApi.getUrl(docId);
      if (res.data.success && res.data.data.url) {
        // Open file in new window/tab
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';
        // Convert local relative API URL to absolute if needed
        const url = res.data.data.url.startsWith('/') 
          ? `${API_URL.replace('/api', '')}${res.data.data.url}` 
          : res.data.data.url;
        window.open(url, '_blank');
      }
    } catch (err) {
      console.error(err);
      alert('Failed to load preview URL.');
    }
  };

  const handleDelete = async (docId: string) => {
    if (!confirm(t('common.confirm', language) + ': Delete this document?')) return;
    try {
      await documentApi.delete(docId);
      setDocuments((prev) => prev.filter((d) => d.id !== docId));
    } catch (err) {
      console.error(err);
      alert('Failed to delete document.');
    }
  };

  return (
    <DashboardShell>
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1">{t('docs.title', language)}</h1>
          <p className="text-gray-500">Secure digital certificates & identity docs vault</p>
        </div>
        <button
          onClick={() => {
            setFileToUpload(null);
            setErrorMessage(null);
            setShowUploadModal(true);
          }}
          className="btn-primary flex items-center justify-center gap-2"
        >
          <span>📤</span> {t('docs.upload', language)}
        </button>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="shimmer h-[160px] rounded-2xl"></div>
          ))}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {docTypesList.map((slot) => {
            const uploadedFile = getDocForType(slot.type);

            return (
              <div
                key={slot.type}
                className={`bg-white rounded-2xl border p-5 flex flex-col justify-between transition-all duration-300 ${
                  uploadedFile 
                    ? 'border-emerald-100 hover:border-emerald-200 hover:shadow-lg hover:shadow-emerald-500/5' 
                    : 'border-gray-100 hover:border-gray-200 hover:shadow-md'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-3xl">{slot.icon}</span>
                    {uploadedFile ? (
                      <span className="badge-success">Uploaded</span>
                    ) : (
                      <span className="badge bg-gray-100 text-gray-400">Empty</span>
                    )}
                  </div>
                  <h3 className="font-bold text-gray-900 mb-1">{slot.label}</h3>
                  <p className="text-xs text-gray-500 mb-4 line-clamp-2">{slot.description}</p>
                </div>

                <div className="pt-4 border-t border-gray-50">
                  {uploadedFile ? (
                    <div className="flex items-center justify-between">
                      <div className="min-w-0 flex-1 mr-3">
                        <p className="text-xs font-semibold text-gray-900 truncate" title={uploadedFile.originalFilename}>
                          {uploadedFile.originalFilename}
                        </p>
                        <p className="text-[10px] text-gray-400">
                          {uploadedFile.fileSizeKb} KB • {new Date(uploadedFile.uploadedAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handlePreview(uploadedFile.id)}
                          className="p-2 rounded-lg bg-gray-50 text-gray-700 hover:bg-gray-100 transition-all"
                          title="Preview"
                        >
                          👁️
                        </button>
                        <button
                          onClick={() => handleDelete(uploadedFile.id)}
                          className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-all"
                          title="Delete"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        setSelectedDocType(slot.type);
                        setFileToUpload(null);
                        setErrorMessage(null);
                        setShowUploadModal(true);
                      }}
                      className="text-xs text-primary font-bold hover:underline flex items-center gap-1.5"
                    >
                      Upload Certificate →
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* UPLOAD MODAL */}
      {showUploadModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-2xl max-w-md w-full p-6 animate-slide-up">
            <h3 className="text-lg font-bold text-gray-900 mb-4">{t('docs.upload', language)}</h3>

            <form onSubmit={handleUploadSubmit} className="space-y-4">
              <div>
                <label className="input-label">Document Type</label>
                <select
                  value={selectedDocType}
                  onChange={(e) => setSelectedDocType(e.target.value)}
                  className="input-field"
                  required
                >
                  {docTypesList.map((slot) => (
                    <option key={slot.type} value={slot.type}>
                      {slot.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Drag and Drop Box */}
              <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-xl p-8 text-center flex flex-col items-center justify-center transition-all ${
                  dragActive 
                    ? 'border-primary bg-primary-light/30' 
                    : fileToUpload 
                    ? 'border-emerald-300 bg-emerald-50/20' 
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <span className="text-4xl mb-3">{fileToUpload ? '📄' : '📁'}</span>
                {fileToUpload ? (
                  <div>
                    <p className="text-sm font-semibold text-gray-800 truncate max-w-[240px]">
                      {fileToUpload.name}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {(fileToUpload.size / 1024).toFixed(1)} KB
                    </p>
                    <button
                      type="button"
                      onClick={() => setFileToUpload(null)}
                      className="text-xs text-red-500 font-semibold mt-2 hover:underline"
                    >
                      Remove file
                    </button>
                  </div>
                ) : (
                  <div>
                    <p className="text-sm text-gray-700 font-medium mb-1">
                      Drag & drop your file here
                    </p>
                    <p className="text-xs text-gray-400 mb-3">or click to browse local files</p>
                    <input
                      type="file"
                      id="fileInput"
                      onChange={handleFileChange}
                      accept=".jpg,.jpeg,.png,.webp,.pdf"
                      className="hidden"
                    />
                    <label
                      htmlFor="fileInput"
                      className="cursor-pointer text-xs bg-gray-50 hover:bg-gray-100 border border-gray-200 font-bold px-3 py-1.5 rounded-lg transition-all"
                    >
                      Choose File
                    </label>
                  </div>
                )}
              </div>

              <div className="text-[10px] text-gray-400 text-center leading-normal">
                Supported formats: PDF, JPEG, PNG, WebP (Max 2MB)
              </div>

              {errorMessage && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                  ⚠️ {errorMessage}
                </div>
              )}

              <div className="pt-4 flex gap-3 justify-end border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="btn-secondary py-2 px-4 shadow-none"
                  disabled={uploading}
                >
                  {t('common.cancel', language)}
                </button>
                <button
                  type="submit"
                  className="btn-primary py-2 px-5 shadow-none"
                  disabled={uploading || !fileToUpload}
                >
                  {uploading ? 'Uploading...' : t('common.save', language)}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
