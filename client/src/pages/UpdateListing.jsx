import { useEffect, useState } from 'react';
import {
  getDownloadURL,
  getStorage,
  ref,
  uploadBytesResumable,
} from 'firebase/storage';
import { app } from '../firebase';
import { useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';

export default function CreateListing() {
  const { currentUser } = useSelector((state) => state.user);
  const navigate = useNavigate();
  const params = useParams();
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

  useEffect(() => {
    const fetchListing = async () => {
      const listingId = params.listingId;
      const res = await fetch(`/api/listing/get/${listingId}`);
      const data = await res.json();
      if (data.success === false) return console.log(data.message);
      setFormData(data);
    };
    fetchListing();
  }, []);

  const handleImageSubmit = (e) => {
    if (files.length > 0 && files.length + formData.imageUrls.length < 7) {
      setUploading(true);
      setImageUploadError(false);
      const promises = [];
      for (let i = 0; i < files.length; i++) promises.push(storeImage(files[i]));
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
      setUploading(false);
    }
  };

  const storeImage = async (file) =>
    new Promise((resolve, reject) => {
      const storage = getStorage(app);
      const fileName = new Date().getTime() + file.name;
      const storageRef = ref(storage, fileName);
      const uploadTask = uploadBytesResumable(storageRef, file);
      uploadTask.on(
        'state_changed',
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          console.log(`Upload is ${progress}% done`);
        },
        (error) => reject(error),
        () => getDownloadURL(uploadTask.snapshot.ref).then(resolve)
      );
    });

  const handleRemoveImage = (index) => {
    setFormData({
      ...formData,
      imageUrls: formData.imageUrls.filter((_, i) => i !== index),
    });
  };

  const handleChange = (e) => {
    if (e.target.id === 'sale' || e.target.id === 'rent') {
      setFormData({ ...formData, type: e.target.id });
    }
    if (['parking', 'furnished', 'offer'].includes(e.target.id)) {
      setFormData({ ...formData, [e.target.id]: e.target.checked });
    }
    if (['number', 'text', 'textarea'].includes(e.target.type)) {
      setFormData({ ...formData, [e.target.id]: e.target.value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.imageUrls.length < 1) return setError('You must upload at least one image');
    if (+formData.regularPrice < +formData.discountPrice)
      return setError('Discount price must be lower than regular price');
    setLoading(true);
    setError(false);
    const res = await fetch(`/api/listing/update/${params.listingId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...formData, userRef: currentUser._id }),
    });
    const data = await res.json();
    setLoading(false);
    if (data.success === false) return setError(data.message);
    navigate(`/listing/${data._id}`);
  };

  return (
    <main className="min-h-screen p-4 bg-gradient-to-br from-blue-50 via-blue-100 to-blue-200 flex justify-center items-start">
      <div className="max-w-5xl w-full bg-white/70 backdrop-blur-md p-6 sm:p-10 rounded-2xl shadow-lg border border-blue-200">
        <h1 className="text-3xl font-bold text-center text-blue-800 mb-8">
          Update a Listing
        </h1>
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-8">
          {/* Left side */}
          <div className="flex flex-col gap-4 flex-1">
            <input
              type="text"
              placeholder="Name"
              className="border border-blue-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              id="name"
              maxLength="62"
              minLength="10"
              required
              onChange={handleChange}
              value={formData.name}
            />
            <textarea
              placeholder="Description"
              className="border border-blue-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              id="description"
              required
              onChange={handleChange}
              value={formData.description}
            />
            <input
              type="text"
              placeholder="Address"
              className="border border-blue-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              id="address"
              required
              onChange={handleChange}
              value={formData.address}
            />

            <div className="flex gap-6 flex-wrap text-blue-700 font-medium">
              {['sale', 'rent', 'parking', 'furnished', 'offer'].map((item) => (
                <div key={item} className="flex gap-2 items-center">
                  <input
                    type="checkbox"
                    id={item}
                    className="w-5 h-5"
                    checked={
                      item === 'sale' || item === 'rent'
                        ? formData.type === item
                        : formData[item]
                    }
                    onChange={handleChange}
                  />
                  <span>{item.charAt(0).toUpperCase() + item.slice(1)}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-6">
              {['bedrooms', 'bathrooms', 'regularPrice', 'discountPrice'].map((field) => {
                if (field === 'discountPrice' && !formData.offer) return null;
                return (
                  <div key={field} className="flex flex-col gap-2">
                    <input
                      type="number"
                      id={field}
                      min={field === 'regularPrice' ? 50 : 1}
                      max={10000000}
                      required
                      className="p-3 border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      onChange={handleChange}
                      value={formData[field]}
                    />
                    <label className="text-blue-700 font-medium">
                      {field === 'regularPrice'
                        ? 'Regular Price' + (formData.type === 'rent' ? ' ($/month)' : '')
                        : field === 'discountPrice'
                        ? 'Discount Price' + (formData.type === 'rent' ? ' ($/month)' : '')
                        : field === 'bedrooms'
                        ? 'Beds'
                        : 'Baths'}
                    </label>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right side */}
          <div className="flex flex-col flex-1 gap-4">
            <p className="font-semibold text-blue-800">
              Images:
              <span className="font-normal text-gray-600 ml-2">
                First image is cover (max 6)
              </span>
            </p>
            <div className="flex gap-4">
              <input
                onChange={(e) => setFiles(e.target.files)}
                className="p-3 border border-blue-300 rounded w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                type="file"
                id="images"
                accept="image/*"
                multiple
              />
              <button
                type="button"
                disabled={uploading}
                onClick={handleImageSubmit}
                className="p-3 text-green-700 border border-green-700 rounded uppercase hover:shadow-lg disabled:opacity-80 transition"
              >
                {uploading ? 'Uploading...' : 'Upload'}
              </button>
            </div>
            {imageUploadError && (
              <p className="text-red-600 text-sm">{imageUploadError}</p>
            )}
            {formData.imageUrls.length > 0 &&
              formData.imageUrls.map((url, index) => (
                <div
                  key={url}
                  className="flex justify-between p-3 border rounded-lg items-center"
                >
                  <img
                    src={url}
                    alt="listing"
                    className="w-24 h-24 object-contain rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(index)}
                    className="p-3 text-red-600 rounded-lg uppercase hover:opacity-75 transition"
                  >
                    Delete
                  </button>
                </div>
              ))}
            <button
              disabled={loading || uploading}
              className="p-3 bg-blue-600 text-white rounded-lg uppercase font-semibold hover:bg-blue-700 disabled:opacity-70 transition"
            >
              {loading ? 'Updating...' : 'Update Listing'}
            </button>
            {error && <p className="text-red-600 text-sm">{error}</p>}
          </div>
        </form>
      </div>
    </main>
  );
}
