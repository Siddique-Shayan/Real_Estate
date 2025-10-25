import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import SwiperCore from "swiper";
import "swiper/css/bundle";
import ListingItem from "../components/ListingItem";

export default function Home() {
  const [offerListings, setOfferListings] = useState([]);
  const [saleListings, setSaleListings] = useState([]);
  const [rentListings, setRentListings] = useState([]);
  SwiperCore.use([Navigation]);

  useEffect(() => {
    const fetchOfferListings = async () => {
      try {
        const res = await fetch("/api/listing/get?offer=true&limit=4");
        const data = await res.json();
        setOfferListings(data);
        fetchRentListings();
      } catch (error) {
        console.log(error);
      }
    };
    const fetchRentListings = async () => {
      try {
        const res = await fetch("/api/listing/get?type=rent&limit=4");
        const data = await res.json();
        setRentListings(data);
        fetchSaleListings();
      } catch (error) {
        console.log(error);
      }
    };
    const fetchSaleListings = async () => {
      try {
        const res = await fetch("/api/listing/get?type=sale&limit=4");
        const data = await res.json();
        setSaleListings(data);
      } catch (error) {
        console.log(error);
      }
    };
    fetchOfferListings();
  }, []);

  // 🌆 Fallback demo images
  const fallbackImages = [
    "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80",
    "https://images.unsplash.com/photo-1480074568708-e7b720bb3f09?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8OHx8aG91c2V8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&q=60&w=600",
    "https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTJ8fGhvdXNlfGVufDB8fDB8fHww&auto=format&fit=crop&q=60&w=600"
  ];

  return (
    <div className="bg-gradient-to-b from-blue-50 to-white min-h-screen">
      {/* Hero Section */}
      <div className="flex flex-col gap-6 p-10 md:p-20 max-w-6xl mx-auto text-center md:text-left">
        <h1 className="text-blue-900 font-extrabold text-3xl md:text-6xl leading-tight">
          Find your next <span className="text-blue-500">perfect</span> <br /> place with ease
        </h1>
        <p className="text-gray-500 text-sm md:text-base">
          <span className="font-medium text-slate-600">Sahand Estate</span> is the
          easiest way to find your dream home. Explore thousands of listings curated just for you.
        </p>
        <Link
          to="/search"
          className="inline-block bg-blue-600 text-white px-5 py-2 rounded-lg font-medium shadow-md hover:bg-blue-700 transition duration-200 w-fit"
        >
          Let’s get started →
        </Link>
      </div>

      {/* Swiper Section */}
      <div className="rounded-xl overflow-hidden shadow-2xl max-w-6xl mx-auto">
        <Swiper
          navigation
          loop
          speed={800}
          className="rounded-xl"
        >
          {(fallbackImages).map(
            (listing, index) => {
              const image =
                typeof listing === "string"
                  ? listing
                  : listing.imageUrls?.[0] || fallbackImages[index % fallbackImages.length];

              return (
                <SwiperSlide key={index}>
                  <div
                    style={{
                      backgroundImage: `linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.3)), url(${image})`,
                      backgroundPosition: "center",
                      backgroundRepeat: "no-repeat",
                      backgroundSize: "cover",
                      height: "500px",
                      width: "100%",
                      borderRadius: "16px",
                      transition: "transform 0.5s ease",
                    }}
                    className="hover:scale-[1.02] duration-500"
                  />
                </SwiperSlide>
              );
            }
          )}
        </Swiper>
      </div>

      {/* Listing Sections */}
      <div className="max-w-6xl mx-auto p-6 flex flex-col gap-12 my-10">
        {offerListings.length > 0 && (
          <div>
            <div className="flex justify-between items-center mb-4 border-b border-blue-100 pb-2">
              <h2 className="text-2xl font-semibold text-blue-700">Recent Offers</h2>
              <Link
                className="text-sm text-blue-600 hover:underline"
                to="/search?offer=true"
              >
                Show more offers →
              </Link>
            </div>
            <div className="flex flex-wrap gap-6">
              {offerListings.map((listing) => (
                <ListingItem listing={listing} key={listing._id} />
              ))}
            </div>
          </div>
        )}

        {rentListings.length > 0 && (
          <div>
            <div className="flex justify-between items-center mb-4 border-b border-blue-100 pb-2">
              <h2 className="text-2xl font-semibold text-blue-700">Recent Rentals</h2>
              <Link
                className="text-sm text-blue-600 hover:underline"
                to="/search?type=rent"
              >
                Show more rentals →
              </Link>
            </div>
            <div className="flex flex-wrap gap-6">
              {rentListings.map((listing) => (
                <ListingItem listing={listing} key={listing._id} />
              ))}
            </div>
          </div>
        )}

        {saleListings.length > 0 && (
          <div>
            <div className="flex justify-between items-center mb-4 border-b border-blue-100 pb-2">
              <h2 className="text-2xl font-semibold text-blue-700">Recent Properties for Sale</h2>
              <Link
                className="text-sm text-blue-600 hover:underline"
                to="/search?type=sale"
              >
                Show more →
              </Link>
            </div>
            <div className="flex flex-wrap gap-6">
              {saleListings.map((listing) => (
                <ListingItem listing={listing} key={listing._id} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
