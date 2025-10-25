import { useSelector, useDispatch } from 'react-redux';
import { useRef, useState, useEffect } from 'react';
import {
  getDownloadURL,
  getStorage,
  ref,
  uploadBytesResumable,
} from 'firebase/storage';
import { app } from '../firebase';
import {
  updateUserStart,
  updateUserSuccess,
  updateUserFailure,
  deleteUserFailure,
  deleteUserStart,
  deleteUserSuccess,
  signOutUserStart,
} from '../redux/user/userSlice';
import { Link } from 'react-router-dom';

export default function Profile() {
  const fileRef = useRef(null);
  const { currentUser, loading, error } = useSelector((state) => state.user);
  const [file, setFile] = useState(undefined);
  const [filePerc, setFilePerc] = useState(0);
  const [fileUploadError, setFileUploadError] = useState(false);
  const [formData, setFormData] = useState({});
  const [updateSuccess, setUpdateSuccess] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const dispatch = useDispatch();

  useEffect(() => {
    if (file) handleFileUpload(file);
  }, [file]);

  const handleFileUpload = (file) => {
    const storage = getStorage(app);
    const fileName = new Date().getTime() + file.name;
    const storageRef = ref(storage, fileName);
    const uploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        setFilePerc(Math.round(progress));
      },
      (error) => setFileUploadError(true),
      () => {
        getDownloadURL(uploadTask.snapshot.ref).then((downloadURL) =>
          setFormData({ ...formData, avatar: downloadURL })
        );
      }
    );
  };

  const handleChange = (e) => setFormData({ ...formData, [e.target.id]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      dispatch(updateUserStart());
      const res = await fetch(`/api/user/update/${currentUser._id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success === false) {
        dispatch(updateUserFailure(data.message));
        return;
      }
      dispatch(updateUserSuccess(data));
      setUpdateSuccess(true);
      setIsEditing(false);
    } catch (error) {
      dispatch(updateUserFailure(error.message));
    }
  };

  const handleDeleteUser = async () => {
    try {
      dispatch(deleteUserStart());
      const res = await fetch(`/api/user/delete/${currentUser._id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success === false) {
        dispatch(deleteUserFailure(data.message));
        return;
      }
      dispatch(deleteUserSuccess(data));
    } catch (error) {
      dispatch(deleteUserFailure(error.message));
    }
  };

  const handleSignOut = async () => {
    try {
      dispatch(signOutUserStart());
      const res = await fetch('/api/auth/signout');
      const data = await res.json();
      if (data.success === false) {
        dispatch(deleteUserFailure(data.message));
        return;
      }
      dispatch(deleteUserSuccess(data));
    } catch (error) {
      dispatch(deleteUserFailure(error.message));
    }
  };

  return (
    <div className="p-6 max-w-lg mx-auto mt-10 bg-gradient-to-b from-blue-50 via-blue-100 to-blue-200 rounded-2xl shadow-lg border border-blue-200">
      <h1 className="text-3xl font-bold text-center text-blue-800 mb-6">Profile</h1>

      {/* --- CARD VIEW --- */}
      {!isEditing ? (
        <div className="bg-white rounded-2xl shadow-md p-6 flex flex-col items-center">
          <img
            src={currentUser.avatar || 'https://cdn-icons-png.flaticon.com/512/149/149071.png'}
            alt="profile"
            className="rounded-full h-28 w-28 object-cover border-4 border-blue-400 mb-4"
          />
          <h2 className="text-2xl font-semibold text-blue-800">{currentUser.username}</h2>
          <p className="text-gray-600 mt-1">{currentUser.email}</p>

          <div className="flex gap-4 mt-6">
            <button
              onClick={() => setIsEditing(true)}
              className="bg-blue-600 text-white px-5 py-2 rounded-lg font-medium hover:bg-blue-700 transition"
            >
              Edit Profile
            </button>

            <Link
              to="/create-listing"
              className="bg-blue-400 text-white px-5 py-2 rounded-lg font-medium hover:bg-blue-500 transition"
            >
              Create Listing
            </Link>
          </div>

          <div className="flex justify-between w-full mt-6 text-sm font-semibold">
            <span onClick={handleDeleteUser} className="text-red-600 cursor-pointer hover:underline">
              Delete Account
            </span>
            <span onClick={handleSignOut} className="text-red-600 cursor-pointer hover:underline">
              Sign Out
            </span>
          </div>
        </div>
      ) : (
        /* --- EDIT FORM --- */
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-5 bg-white p-6 rounded-2xl shadow-sm"
        >
          <input
            onChange={(e) => setFile(e.target.files[0])}
            type="file"
            ref={fileRef}
            hidden
            accept="image/*"
          />
          <img
            onClick={() => fileRef.current.click()}
            src={formData.avatar || currentUser.avatar}
            alt="profile"
            className="rounded-full h-28 w-28 object-cover cursor-pointer self-center border-4 border-blue-400 hover:scale-105 transition-all duration-200"
          />
          <p className="text-sm text-center">
            {fileUploadError ? (
              <span className="text-red-600 font-medium">Error uploading image</span>
            ) : filePerc > 0 && filePerc < 100 ? (
              <span className="text-blue-600 font-medium">{`Uploading ${filePerc}%`}</span>
            ) : filePerc === 100 ? (
              <span className="text-green-600 font-medium">Image uploaded!</span>
            ) : (
              ''
            )}
          </p>

          <input
            type="text"
            placeholder="Username"
            defaultValue={currentUser.username}
            id="username"
            className="border border-blue-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            onChange={handleChange}
          />
          <input
            type="email"
            placeholder="Email"
            id="email"
            defaultValue={currentUser.email}
            className="border border-blue-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            onChange={handleChange}
          />
          <input
            type="password"
            placeholder="Password"
            id="password"
            className="border border-blue-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            onChange={handleChange}
          />

          <div className="flex gap-4">
            <button
              disabled={loading}
              className="bg-blue-600 text-white rounded-lg p-3 flex-1 uppercase font-semibold hover:bg-blue-700 transition-all disabled:opacity-70"
            >
              {loading ? 'Loading...' : 'Save'}
            </button>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="bg-gray-300 text-gray-800 rounded-lg p-3 flex-1 uppercase font-semibold hover:bg-gray-400 transition-all"
            >
              Cancel
            </button>
          </div>

          {updateSuccess && (
            <p className="text-green-600 text-center">Profile updated successfully!</p>
          )}
        </form>
      )}
    </div>
  );
}
