import { useState } from 'react';
import {
  getDownloadURL,
  getStorage,
  ref,
  uploadBytesResumable,
} from 'firebase/storage';
import { app } from '../firebase';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

export default function CreateListing() {
  const { currentUser } = useSelector((state) => state.user);
  const navigate = useNavigate();
  const [files, setFiles] = useState([]);
  const [formData, setFormData] = useState({
    imageUrls: [],
    name: '',
    description: '',
    address: '',
    type: 'rent',
    bedrooms: 1,
    bathrooms: 1,
    regularPrice: 50,
    discountPrice: 0,
    offer: false,
    parking: false,
    furnished: false,
  });
  const [imageUploadError, setImageUploadError] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleImageSubmit = (e) => {
    if (files.length > 0 && files.length + formData.imageUrls.length < 7) {
      setUploading(true);
      setImageUploadError(false);
      const promises = [];
      for (let i = 0; i < files.length; i++) {
        promises.push(storeImage(files[i]));
      }
      Promise.all(promises)
        .then((urls) => {
          setFormData({
            ...formData,
            imageUrls: formData.imageUrls.concat(urls),
          });
          setUploading(false);
        })
        .catch(() => {
          setImageUploadError('Image upload failed (2 mb max per image)');
          setUploading(false);
        });
    } else {
      setImageUploadError('You can only upload 6 images per listing');
    }
  };

  const storeImage = async (file) => {
    return new Promise((resolve, reject) => {
      const storage = getStorage(app);
      const fileName = new Date().getTime() + file.name;
      const storageRef = ref(storage, fileName);
      const uploadTask = uploadBytesResumable(storageRef, file);
      uploadTask.on(
        'state_changed',
        null,
        reject,
        () => {
          getDownloadURL(uploadTask.snapshot.ref).then(resolve);
        }
      );
    });
  };

  const handleRemoveImage = (index) => {
    setFormData({
      ...formData,
      imageUrls: formData.imageUrls.filter((_, i) => i !== index),
    });
  };

  const handleChange = (e) => {
    if (e.target.id === 'sale' || e.target.id === 'rent') {
      setFormData({ ...formData, type: e.target.id });
    } else if (
      e.target.id === 'parking' ||
      e.target.id === 'furnished' ||
      e.target.id === 'offer'
    ) {
      setFormData({ ...formData, [e.target.id]: e.target.checked });
    } else if (
      ['number', 'text', 'textarea'].includes(e.target.type)
    ) {
      setFormData({ ...formData, [e.target.id]: e.target.value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (formData.imageUrls.length < 1)
        return setError('You must upload at least one image');
      if (+formData.regularPrice < +formData.discountPrice)
        return setError('Discount price must be lower than regular price');
      setLoading(true);
      const res = await fetch('/api/listing/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, userRef: currentUser._id }),
      });
      const data = await res.json();
      setLoading(false);
      if (data.success === false) return setError(data.message);
      navigate(`/listing/${data._id}`);
    } catch (error) {
      setError(error.message);
      setLoading(false);
    }
  };

  return (
    <main className="p-6 max-w-4xl mx-auto bg-white/70 backdrop-blur-lg rounded-2xl shadow-lg border border-blue-100 my-10">
      <h1 className="text-4xl font-bold text-center text-blue-800 mb-8">
        Create a <span className="text-blue-500">Listing</span>
      </h1>

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-8">
        {/* Left Section */}
        <div className="flex flex-col gap-4 flex-1">
          <input
            type="text"
            id="name"
            placeholder="Name"
            className="border border-blue-200 p-3 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
            maxLength="62"
            minLength="10"
            required
            onChange={handleChange}
            value={formData.name}
          />
          <textarea
            id="description"
            placeholder="Description"
            className="border border-blue-200 p-3 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
            required
            onChange={handleChange}
            value={formData.description}
          />
          <input
            type="text"
            id="address"
            placeholder="Address"
            className="border border-blue-200 p-3 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
            required
            onChange={handleChange}
            value={formData.address}
          />

          <div className="flex flex-wrap gap-4">
            {['sale', 'rent', 'parking', 'furnished', 'offer'].map((field) => (
              <label key={field} className="flex items-center gap-2 text-blue-800">
                <input
                  type="checkbox"
                  id={field}
                  className="w-5 h-5 accent-blue-600"
                  onChange={handleChange}
                  checked={
                    field === 'sale'
                      ? formData.type === 'sale'
                      : field === 'rent'
                      ? formData.type === 'rent'
                      : formData[field]
                  }
                />
                <span className="capitalize">{field}</span>
              </label>
            ))}
          </div>

          <div className="flex flex-wrap gap-6">
            <InputNumber label="Beds" id="bedrooms" value={formData.bedrooms} handleChange={handleChange} />
            <InputNumber label="Baths" id="bathrooms" value={formData.bathrooms} handleChange={handleChange} />
            <InputNumber label="Regular Price" id="regularPrice" value={formData.regularPrice} handleChange={handleChange} />
            {formData.offer && (
              <InputNumber label="Discount Price" id="discountPrice" value={formData.discountPrice} handleChange={handleChange} />
            )}
          </div>
        </div>

        {/* Right Section */}
        <div className="flex flex-col flex-1 gap-4">
          <p className="font-semibold text-blue-700">
            Images:
            <span className="font-normal text-gray-500 ml-2">
              The first image will be the cover (max 6)
            </span>
          </p>

          <div className="flex gap-3">
            <input
              onChange={(e) => setFiles(e.target.files)}
              className="p-3 border border-blue-200 rounded w-full focus:ring-2 focus:ring-blue-400 outline-none"
              type="file"
              id="images"
              accept="image/*"
              multiple
            />
            <button
              type="button"
              disabled={uploading}
              onClick={handleImageSubmit}
              className="p-3 px-6 text-white bg-blue-700 rounded-lg uppercase hover:bg-blue-800 transition-all disabled:opacity-80"
            >
              {uploading ? 'Uploading...' : 'Upload'}
            </button>
          </div>

          {imageUploadError && (
            <p className="text-red-600 text-sm">{imageUploadError}</p>
          )}

          {formData.imageUrls.map((url, index) => (
            <div
              key={url}
              className="flex justify-between p-3 border border-blue-100 items-center rounded-lg bg-blue-50"
            >
              <img
                src={url}
                alt="listing"
                className="w-20 h-20 object-cover rounded-md"
              />
              <button
                type="button"
                onClick={() => handleRemoveImage(index)}
                className="text-red-600 font-semibold uppercase hover:underline"
              >
                Delete
              </button>
            </div>
          ))}

          <button
            disabled={loading || uploading}
            className="p-3 bg-gradient-to-r from-blue-600 to-blue-800 text-white rounded-lg uppercase hover:scale-[1.02] transition-all disabled:opacity-80"
          >
            {loading ? 'Creating...' : 'Create Listing'}
          </button>

          {error && <p className="text-red-600 text-sm">{error}</p>}
        </div>
      </form>
    </main>
  );
}

// Small input helper component
function InputNumber({ label, id, value, handleChange }) {
  return (
    <div className="flex flex-col items-start">
      <input
        type="number"
        id={id}
        min="0"
        max="10000000"
        className="p-3 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
        onChange={handleChange}
        value={value}
      />
      <label htmlFor={id} className="text-sm text-blue-700 mt-1">{label}</label>
    </div>
  );
}
