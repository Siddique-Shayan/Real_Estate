import React from 'react';

export default function About() {
  return (
    <div className="py-20 px-6 max-w-6xl mx-auto bg-gradient-to-br from-blue-50 via-blue-100 to-blue-200 rounded-2xl shadow-md">
      <h1 className="text-4xl font-extrabold mb-6 text-blue-800 text-center">
        About <span className="text-blue-500">Sahand Estate</span>
      </h1>

      <div className="space-y-6 text-slate-700 text-lg leading-relaxed">
        <p>
          <span className="font-semibold text-blue-700">Sahand Estate</span> is a leading real estate agency that helps clients
          buy, sell, and rent properties in the most desirable neighborhoods.
          Our experienced agents provide exceptional service to make your real estate journey smooth and rewarding.
        </p>

        <p>
          Our mission is to help our clients achieve their real estate goals with
          <span className="font-semibold"> expert advice</span>, <span className="font-semibold">personalized service</span>, and a
          deep understanding of the local market.
        </p>

        <p>
          With years of expertise and passion for real estate, we ensure every client enjoys an
          exciting and satisfying experience while buying or selling a property.
        </p>
      </div>
    </div>
  );
}
