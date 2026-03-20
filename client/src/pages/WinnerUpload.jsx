import { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { useApp } from '../context/AppContext';
import { Upload, CheckCircle, AlertCircle, Image } from 'lucide-react';

export default function WinnerUpload() {
  const { backendUrl, token, user, refreshUser } = useApp();
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFile = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return toast.error('Please select a file');
    const formData = new FormData();
    formData.append('proof', file);
    setLoading(true);
    try {
      const { data } = await axios.post(
        `${backendUrl}/api/users/upload-proof`,
        formData,
        { headers: { token, 'Content-Type': 'multipart/form-data' } }
      );
      if (data.success) {
        toast.success('Proof submitted! Awaiting admin verification.');
        refreshUser();
      } else {
        toast.error(data.message);
      }
    } catch {
      toast.error('Upload failed');
    } finally {
      setLoading(false);
    }
  };

  const statusConfig = {
    none: null,
    pending: { icon: AlertCircle, color: 'amber', text: 'Under review by admin' },
    approved: { icon: CheckCircle, color: 'emerald', text: 'Proof approved! You\'re a verified winner.' },
    rejected: { icon: AlertCircle, color: 'red', text: 'Proof rejected. Please resubmit a clearer screenshot.' },
  };

  const currentStatus = statusConfig[user?.winnerProofStatus];

  return (
    <div className="min-h-screen bg-black pt-24 pb-12 px-4">
      <div className="max-w-lg mx-auto">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl">
              <Upload className="w-10 h-10 text-amber-400" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Winner Verification</h1>
          <p className="text-gray-400">Upload a screenshot of your recorded scores to claim your prize</p>
        </div>

        {currentStatus && (
          <div className={`mb-6 p-4 bg-${currentStatus.color}-500/10 border border-${currentStatus.color}-500/20 rounded-2xl flex items-center gap-3`}>
            <currentStatus.icon className={`w-5 h-5 text-${currentStatus.color}-400`} />
            <p className={`text-${currentStatus.color}-300 text-sm`}>{currentStatus.text}</p>
          </div>
        )}

        <div className="bg-gray-900/80 border border-gray-800 rounded-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* File Drop Zone */}
            <div
              className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer ${
                preview ? 'border-emerald-500/50 bg-emerald-500/5' : 'border-gray-700 hover:border-gray-500'
              }`}
              onClick={() => document.getElementById('proof-input').click()}
            >
              {preview ? (
                <div>
                  <img src={preview} alt="Preview" className="max-h-48 mx-auto rounded-xl object-contain" />
                  <p className="text-emerald-400 text-sm mt-3">✓ {file.name}</p>
                </div>
              ) : (
                <div>
                  <Image className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-400 text-sm mb-1">Click to upload screenshot</p>
                  <p className="text-gray-600 text-xs">PNG, JPG, WebP — Max 5MB</p>
                </div>
              )}
              <input
                id="proof-input"
                type="file"
                accept="image/*"
                onChange={handleFile}
                className="hidden"
              />
            </div>

            <div className="p-4 bg-blue-500/5 border border-blue-500/10 rounded-xl text-xs text-gray-400">
              <p className="font-medium text-blue-400 mb-1">📋 Requirements:</p>
              <ul className="space-y-1 list-disc list-inside">
                <li>Screenshot must show your scores from this platform</li>
                <li>Must be from the draw month you won</li>
                <li>Image must be clear and readable</li>
              </ul>
            </div>

            <button
              type="submit"
              disabled={loading || !file || user?.winnerProofStatus === 'approved'}
              className="w-full py-4 bg-amber-500 text-black font-bold rounded-xl hover:bg-amber-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-amber-500/30"
            >
              {loading ? 'Uploading...' : 'Submit Proof'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
