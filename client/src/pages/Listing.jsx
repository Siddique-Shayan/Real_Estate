import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Swiper, SwiperSlide } from 'swiper/react';
import SwiperCore from 'swiper';
import { useSelector } from 'react-redux';
import { Navigation } from 'swiper/modules';
import 'swiper/css/bundle';
import {
  FaBath,
  FaBed,
  FaChair,
  FaMapMarkerAlt,
  FaParking,
  FaShare,
} from 'react-icons/fa';
import Contact from '../components/Contact';

export default function Listing() {
  SwiperCore.use([Navigation]);
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [copied, setCopied] = useState(false);
  const [contact, setContact] = useState(false);
  const params = useParams();
  const navigate = useNavigate(); // ✅ useNavigate hook
  const { currentUser } = useSelector((state) => state.user);

  useEffect(() => {
    const fetchListing = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/listing/get/${params.listingId}`);
        const data = await res.json();
        if (data.success === false) {
          setError(true);
          setLoading(false);
          return;
        }
        setListing(data);
        setLoading(false);
        setError(false);
      } catch (error) {
        setError(true);
        setLoading(false);
      }
    };
    fetchListing();
  }, [params.listingId]);

  return (
    <main className="bg-gradient-to-b from-blue-50 to-white min-h-screen">
      {loading && <p className="text-center my-7 text-2xl text-blue-700">Loading...</p>}
      {error && (
        <p className="text-center my-7 text-2xl text-red-600">
          Something went wrong!
        </p>
      )}

      {listing && !loading && !error && (
        <div className="relative">
          {/* Swiper for images */}
          <Swiper navigation className="rounded-b-3xl overflow-hidden">
            {listing.imageUrls.map((url) => (
              <SwiperSlide key={url}>
                <div
                  className="h-[550px] mt-5"
                  style={{
                    background: `url(${url}) center no-repeat`,
                    backgroundSize: 'contain',
                  }}
                ></div>
              </SwiperSlide>
            ))}
          </Swiper>

          {/* Copy Link Button */}
          <div className="fixed top-[13%] right-[3%] z-10 border rounded-full w-12 h-12 flex justify-center items-center bg-white shadow-lg cursor-pointer hover:scale-105 transition">
            <FaShare
              className="text-blue-600"
              onClick={() => {
                navigator.clipboard.writeText(window.location.href);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
            />
          </div>

          {copied && (
            <p className="fixed top-[23%] right-[5%] z-10 bg-blue-100 text-blue-800 rounded-md shadow-md p-2 text-sm font-medium">
              Link copied!
            </p>
          )}

          {/* Listing Details */}
          <div className="max-w-4xl mx-auto p-6 my-10 bg-white/60 backdrop-blur-md rounded-xl shadow-md border border-blue-100">
            <h1 className="text-3xl font-semibold text-blue-800 mb-2">
              {listing.name}
            </h1>
            <p className="text-2xl font-semibold text-blue-700 mb-4">
              ${listing.offer
                ? listing.discountPrice.toLocaleString('en-US')
                : listing.regularPrice.toLocaleString('en-US')}
              {listing.type === 'rent' && ' / month'}
            </p>

            <p className="flex items-center gap-2 text-slate-600 text-sm mb-3">
              <FaMapMarkerAlt className="text-blue-600" />
              {listing.address}
            </p>

            <div className="flex flex-wrap gap-4 mb-5">
              <p className="bg-blue-700 text-white px-4 py-1 rounded-md text-sm font-medium shadow-sm">
                {listing.type === 'rent' ? 'For Rent' : 'For Sale'}
              </p>
              {listing.offer && (
                <p className="bg-green-600 text-white px-4 py-1 rounded-md text-sm font-medium shadow-sm">
                  ${+listing.regularPrice - +listing.discountPrice} OFF
                </p>
              )}
            </div>

            <p className="text-slate-700 leading-relaxed mb-6">
              <span className="font-semibold text-blue-800">Description: </span>
              {listing.description}
            </p>

            <ul className="text-blue-900 font-medium text-sm flex flex-wrap items-center gap-4 sm:gap-6 mb-6">
              <li className="flex items-center gap-1">
                <FaBed className="text-lg" />
                {listing.bedrooms > 1
                  ? `${listing.bedrooms} beds`
                  : `${listing.bedrooms} bed`}
              </li>
              <li className="flex items-center gap-1">
                <FaBath className="text-lg" />
                {listing.bathrooms > 1
                  ? `${listing.bathrooms} baths`
                  : `${listing.bathrooms} bath`}
              </li>
              <li className="flex items-center gap-1">
                <FaParking className="text-lg" />
                {listing.parking ? 'Parking Available' : 'No Parking'}
              </li>
              <li className="flex items-center gap-1">
                <FaChair className="text-lg" />
                {listing.furnished ? 'Furnished' : 'Unfurnished'}
              </li>
            </ul>

            {currentUser && listing.userRef !== currentUser._id && !contact && (
              <button
                onClick={() => setContact(true)}
                className="w-full bg-blue-700 text-white rounded-lg uppercase font-semibold hover:bg-blue-800 transition p-3"
              >
                Contact Landlord
              </button>
            )}
            {contact && <Contact listing={listing} />}

            {/* ✅ Done Button */}
            <div className="flex justify-center mt-8">
              <button
                onClick={() => navigate('/')}
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-semibold shadow-md transition"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
