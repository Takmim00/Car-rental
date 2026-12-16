"use client";

import Link from "next/link";
import { FaArrowRight, FaCarSide, FaGasPump, FaStar } from "react-icons/fa6";

const SPEED_LINE_POSITIONS = [12, 26, 40, 54, 68, 78];

const Banner = () => {
  return (
    <div className="relative w-full min-h-screen flex items-center justify-center overflow-hidden">
      {/* Animated Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-purple-900 to-indigo-900 animate-gradient"></div>

      {/* Floating Particles/Orbs */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob"></div>
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-indigo-500 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-2000"></div>
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-4000"></div>

      {/* Content Container */}
      <div className="relative z-10 container mx-auto px-6 py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Text Content */}
          <div className="text-white space-y-8 animate-fade-in-up">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full border border-white/20 text-sm font-medium mb-4 hover:bg-white/20 transition-all cursor-pointer group">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
              Premium Fleet Available Now
            </div>

            {/* Main Heading */}
            <h1 className="text-5xl md:text-7xl font-extrabold leading-tight">
              Drive Your{" "}
              <span className="bg-gradient-to-r from-pink-400 via-purple-400 to-indigo-400 bg-clip-text text-transparent">
                Dreams Today!
              </span>
            </h1>

            {/* Description */}
            <p className="text-lg md:text-xl text-gray-200 max-w-xl leading-relaxed">
              Experience the thrill of luxury without compromising on value. Our
              curated collection offers premium vehicles at unbeatable prices,
              perfect for your next adventure or special occasion.
            </p>

            {/* Features List */}
            <div className="flex flex-wrap gap-4 pt-4">
              {[
                { icon: FaStar, text: "5-Star Service" },
                { icon: FaGasPump, text: "Premium Fuel Included" },
                { icon: FaCarSide, text: "Luxury Fleet" },
              ].map((feature, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2 px-4 py-3 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 hover:bg-white/10 transition-all group cursor-default"
                >
                  <feature.icon className="text-purple-400 text-lg group-hover:text-pink-400 transition-colors" />
                  <span className="font-medium">{feature.text}</span>
                </div>
              ))}
            </div>

            {/* CTA Button */}
            <div className="pt-2">
              <Link href="/availableCar" className="inline-block">
                <button
                  type="button"
                  className="group relative overflow-hidden px-8 py-4 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 rounded-full text-white font-bold text-lg shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1"
                >
                  <span className="relative z-10 flex items-center gap-3">
                    Explore Our Fleet
                    <FaArrowRight className="group-hover:translate-x-1 group-hover:-rotate-6 transition-transform" />
                  </span>
                  {/* Button Shine Effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 group-hover:animate-shine"></div>
                </button>
              </Link>
            </div>

            {/* Trust Indicators */}
            <div className="flex items-center gap-6 pt-6 text-sm text-gray-300">
              <span className="flex items-center gap-2">
                <FaStar className="text-yellow-400" /> 4.9/5 Rating
              </span>
              <span className="w-1 h-1 bg-gray-500 rounded-full"></span>
              <span className="flex items-center gap-2">
                <svg
                  className="w-5 h-5 text-green-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>{" "}
                Verified Reviews
              </span>
            </div>
          </div>

          {/* Car Image with Effects */}
          <div className="relative animate-fade-in-right">
            {/* Glow Effect Behind Car */}
            <div className="absolute inset-0 bg-gradient-to-tr from-pink-500/20 via-purple-500/20 to-indigo-500/20 rounded-full blur-3xl transform scale-90"></div>

            {/* Main Car Image */}
            <img
              src="https://i.ibb.co.com/2v98TRB/car.png"
              alt="Luxury Sports Car"
              className="relative z-10 w-full max-w-md mx-auto drop-shadow-2xl hover:drop-shadow-[0_20px_60px_rgba(168,85,247,0.3)] transition-all duration-500 animate-float"
            />

            {/* Floating Cards */}
            <div className="absolute -left-4 top-20 bg-white/90 backdrop-blur-lg rounded-xl p-4 shadow-xl border border-purple-100 animate-float-delayed z-20">
              <p className="text-xs text-gray-500 font-medium">Starting From</p>
              <p className="text-2xl font-bold text-transparent bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text">
                $49
                <span className="text-base font-normal text-gray-700">
                  /day
                </span>
              </p>
            </div>

            {/* Decorative Elements */}
            <div className="absolute -right-4 md:-right-8 bottom-32 w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-full flex items-center justify-center shadow-lg animate-float-delayed z-20">
              <FaCarSide className="text-white text-2xl" />
            </div>

            {/* Speed Lines */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-full">
              {SPEED_LINE_POSITIONS.map((topPercent, i) => (
                <div
                  key={i}
                  className="absolute w-1 h-24 bg-gradient-to-b from-purple-500/30 to-transparent animate-twinkle"
                  style={{
                    top: `${topPercent}%`,
                    left: `${15 + i * 14}%`,
                    transform: `rotate(${i * 60}deg)`,
                  }}
                ></div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Wave Divider */}
        <div className="absolute bottom-0 left-0 right-0 pointer-events-none">
          <svg
            viewBox="0 0 1440 120"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-auto text-purple-900"
          >
            <path
              d="M0 64L48 67.8C96 71 192 77 288 75.5C384 74 480 65 576 63.5C672 62 768 67 864 71.5C960 76 1056 80 1152 78.5C1248 77 1344 70 1392 67L1440 64V120H1392C1344 120 1248 120 1152 120C1056 120 960 120 864 120C768 120 672 120 576 120C480 120 384 120 288 120C192 120 96 120 48 120H0V64Z"
              fill="currentColor"
            />
          </svg>
        </div>
      </div>
    </div>
  );
};

export default Banner;
