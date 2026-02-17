import { useState, useRef } from 'react';
import { Camera, Upload, X, Image as ImageIcon } from 'lucide-react';
import api from '../utils/api';
import toast from 'react-hot-toast';

const ImageUpload = ({ onImageUploaded, currentImageUrl = null }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(currentImageUrl);
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      validateAndPreview(file);
    }
  };

  const validateAndPreview = (file) => {
    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Please select a valid image file (JPEG, PNG, GIF, WebP)');
      return;
    }

    // Validate file size (5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image file size must be less than 5MB');
      return;
    }

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreviewUrl(e.target.result);
    };
    reader.readAsDataURL(file);

    // Upload the file
    uploadImage(file);
  };

  const uploadImage = async (file) => {
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);

      const response = await api.post('/reports/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.success) {
        toast.success('Image uploaded successfully!');
        onImageUploaded(response.data.imageUrl);
      } else {
        throw new Error(response.data.message || 'Upload failed');
      }
    } catch (error) {
      console.error('Upload error:', error);
      toast.error(error.response?.data?.message || 'Failed to upload image');
      setPreviewUrl(currentImageUrl); // Reset to current image if upload failed
    } finally {
      setIsUploading(false);
    }
  };

  const handleCameraCapture = (event) => {
    const file = event.target.files[0];
    if (file) {
      validateAndPreview(file);
    }
  };

  const removeImage = () => {
    setPreviewUrl(null);
    onImageUploaded(null);
    // Reset file inputs
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const triggerCamera = () => {
    cameraInputRef.current?.click();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-gray-700">
          Waste Photo (Optional)
        </label>
        {previewUrl && (
          <button
            type="button"
            onClick={removeImage}
            className="text-red-500 hover:text-red-700 p-1"
            disabled={isUploading}
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Hidden file inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
        disabled={isUploading}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleCameraCapture}
        className="hidden"
        disabled={isUploading}
      />

      {/* Upload buttons */}
      {!previewUrl && (
        <div className="flex gap-2">
          <button
            type="button"
            onClick={triggerCamera}
            disabled={isUploading}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Camera size={16} />
            Take Photo
          </button>
          <button
            type="button"
            onClick={triggerFileSelect}
            disabled={isUploading}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Upload size={16} />
            Upload Image
          </button>
        </div>
      )}

      {/* Image preview */}
      {previewUrl && (
        <div className="relative">
          <div className="border-2 border-gray-200 rounded-lg overflow-hidden">
            <img
              src={previewUrl}
              alt="Waste preview"
              className="w-full h-48 object-cover"
            />
          </div>
          {isUploading && (
            <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
              <div className="text-white text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-2"></div>
                <p>Uploading...</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Upload status */}
      {isUploading && (
        <p className="text-sm text-gray-600">
          Uploading image, please wait...
        </p>
      )}

      {!previewUrl && !isUploading && (
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
          <ImageIcon className="mx-auto h-12 w-12 text-gray-400 mb-2" />
          <p className="text-sm text-gray-500">
            No image selected. Take a photo or upload an image of the waste.
          </p>
        </div>
      )}
    </div>
  );
};

export default ImageUpload;