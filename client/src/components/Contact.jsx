import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

export default function Contact({ listing }) {
  const [landlord, setLandlord] = useState(null);
  const [message, setMessage] = useState('');

  const onChange = (e) => setMessage(e.target.value);

  useEffect(() => {
    const fetchLandlord = async () => {
      try {
        const res = await fetch(`/api/user/${listing.userRef}`);
        const data = await res.json();
        setLandlord(data);
      } catch (error) {
        console.log(error);
      }
    };
    fetchLandlord();
  }, [listing.userRef]);

  return (
    <>
      {landlord && (
        <div className="flex flex-col gap-3 bg-gradient-to-br from-blue-50 to-blue-100 p-5 rounded-2xl shadow-md border border-blue-200">
          <p className="text-gray-700 text-sm sm:text-base">
            Contact{' '}
            <span className="font-semibold text-blue-700">{landlord.username}</span>{' '}
            for{' '}
            <span className="font-semibold text-blue-600">
              {listing.name.toLowerCase()}
            </span>
          </p>

          <textarea
            name="message"
            id="message"
            rows="3"
            value={message}
            onChange={onChange}
            placeholder="Type your message..."
            className="w-full border border-blue-200 focus:border-blue-400 focus:ring focus:ring-blue-200 p-3 rounded-xl bg-white text-gray-700 placeholder-gray-400 outline-none transition-all"
          ></textarea>

          <Link
            to={`mailto:${landlord.email}?subject=Regarding ${listing.name}&body=${message}`}
            className="bg-blue-600 hover:bg-blue-700 text-white text-center py-3 rounded-xl font-semibold uppercase transition-all duration-200 shadow-md hover:shadow-lg"
          >
            Send Message
          </Link>
        </div>
      )}
    </>
  );
}
