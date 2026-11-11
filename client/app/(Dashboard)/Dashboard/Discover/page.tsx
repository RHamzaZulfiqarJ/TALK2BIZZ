
"use client";

import { useState } from "react";
import {
  Search,
  MapPin,
  Building2,
  Sparkles,
  Filter,
  ArrowUpRight,
  Globe,
  BriefcaseBusiness,
  Bot,
  Info,
  RotateCcw,
} from "lucide-react";

export default function DiscoverPage() {
  const [industry, setIndustry] = useState("");
  const [location, setLocation] = useState("");
  const [keywords, setKeywords] = useState("");
  const [searchStarted, setSearchStarted] = useState(false);

  const handleSearch = () => {
    if (!industry && !location && !keywords) return;
    setSearchStarted(true);
  };

  const handleClear = () => {
    setIndustry("");
    setLocation("");
    setKeywords("");
    setSearchStarted(false);
  };

  return (
    <div className="space-y-7">

      {/* Page Introduction */}
      <section>
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#8B624B]">
          <Sparkles size={14} />
          AI Business Discovery
        </div>

        <h2 className="mt-3 text-2xl font-semibold tracking-tight text-[#443832] md:text-3xl">
          Find your next business opportunity.
        </h2>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#79685D]">
          Discover potential business prospects using AI. Define your target
          market and let the Discovery Agent help identify relevant businesses.
        </p>
      </section>

      {/* Discovery Agent Banner */}
      <section className="flex flex-col gap-4 rounded-2xl border border-[#E8DCD1] bg-[#F1E6DC] p-5 sm:flex-row sm:items-center">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-[#8B624B]">
          <Bot size={25} />
        </div>

        <div className="flex-1">
          <h3 className="text-sm font-semibold text-[#443832]">
            Business Discovery Agent
          </h3>
          <p className="mt-1 text-xs leading-5 text-[#79685D]">
            The AI agent searches for businesses based on your criteria and
            analyzes publicly available information to identify potential
            opportunities.
          </p>
        </div>

        <span className="w-fit rounded-full bg-white px-3 py-1.5 text-xs font-medium text-[#8B624B]">
          Ready for configuration
        </span>
      </section>

      {/* Search Configuration */}
      <section className="rounded-2xl border border-[#E8DCD1] bg-white p-5 shadow-sm sm:p-7">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-[#443832]">
              Search Configuration
            </h3>
            <p className="mt-1 text-xs text-[#79685D]">
              Specify the type of businesses you want to discover.
            </p>
          </div>

          <div className="rounded-xl bg-[#F1E6DC] p-2.5 text-[#8B624B]">
            <Filter size={19} />
          </div>
        </div>

        <div className="mt-7 grid gap-5 md:grid-cols-2">

          {/* Industry */}
          <div>
            <label className="mb-2 block text-sm font-medium text-[#443832]">
              Industry / Business Type
            </label>

            <div className="relative">
              <BriefcaseBusiness
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8B624B]"
              />

              <input
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                placeholder="e.g. Real Estate, Restaurants, Retail"
                className="h-12 w-full rounded-xl border border-[#E8DCD1] bg-[#FAF8F5] pl-11 pr-4 text-sm text-[#443832] outline-none transition focus:border-[#C18B68] focus:ring-2 focus:ring-[#C18B68]/15"
              />
            </div>
          </div>

          {/* Location */}
          <div>
            <label className="mb-2 block text-sm font-medium text-[#443832]">
              Target Location
            </label>

            <div className="relative">
              <MapPin
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8B624B]"
              />

              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Lahore, Pakistan"
                className="h-12 w-full rounded-xl border border-[#E8DCD1] bg-[#FAF8F5] pl-11 pr-4 text-sm text-[#443832] outline-none transition focus:border-[#C18B68] focus:ring-2 focus:ring-[#C18B68]/15"
              />
            </div>
          </div>

          {/* Keywords */}
          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-medium text-[#443832]">
              Search Keywords
              <span className="ml-2 text-xs font-normal text-[#79685D]">
                Optional
              </span>
            </label>

            <div className="relative">
              <Search
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8B624B]"
              />

              <input
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                placeholder="e.g. growing businesses, small companies, marketing services"
                className="h-12 w-full rounded-xl border border-[#E8DCD1] bg-[#FAF8F5] pl-11 pr-4 text-sm text-[#443832] outline-none transition focus:border-[#C18B68] focus:ring-2 focus:ring-[#C18B68]/15"
              />
            </div>
          </div>
        </div>

        <div className="mt-7 flex flex-col gap-3 border-t border-[#E8DCD1] pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-[#79685D]">
            <Info size={14} className="mr-1 inline" />
            Search results will depend on available business data sources.
          </p>

          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              onClick={handleClear}
              type="button"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E8DCD1] px-4 py-3 text-sm font-medium text-[#79685D] transition hover:bg-[#FAF8F5]"
            >
              <RotateCcw size={15} />
              Clear
            </button>

            <button
              onClick={handleSearch}
              type="button"
              disabled={!industry && !location && !keywords}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#8B624B] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#C18B68] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Sparkles size={16} />
              Start Discovery
            </button>
          </div>
        </div>
      </section>

      {/* Results Area */}
      <section className="rounded-2xl border border-[#E8DCD1] bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-base font-semibold text-[#443832]">
              Discovery Results
            </h3>
            <p className="mt-1 text-xs text-[#79685D]">
              Businesses identified through your discovery searches will appear here.
            </p>
          </div>

          <span className="w-fit rounded-full bg-[#F1E6DC] px-3 py-1.5 text-xs font-medium text-[#8B624B]">
            0 businesses
          </span>
        </div>

        <div className="mt-7 flex min-h-[220px] flex-col items-center justify-center rounded-xl border border-dashed border-[#D8B99F] bg-[#FAF8F5] px-5 py-10 text-center">

          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F1E6DC] text-[#8B624B]">
            {searchStarted ? (
              <Building2 size={25} />
            ) : (
              <Search size={25} />
            )}
          </div>

          <h4 className="mt-4 text-sm font-semibold text-[#443832]">
            {searchStarted
              ? "Search configuration submitted"
              : "No businesses discovered yet"}
          </h4>

          <p className="mt-2 max-w-md text-xs leading-6 text-[#79685D]">
            {searchStarted
              ? "Your search criteria are ready. Connect the Business Discovery Agent to retrieve and analyze real business records."
              : "Enter your target industry and location above to begin discovering potential business opportunities."}
          </p>

          {searchStarted && (
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {industry && (
                <span className="rounded-lg bg-white px-3 py-2 text-xs text-[#8B624B]">
                  {industry}
                </span>
              )}
              {location && (
                <span className="rounded-lg bg-white px-3 py-2 text-xs text-[#8B624B]">
                  {location}
                </span>
              )}
              {keywords && (
                <span className="rounded-lg bg-white px-3 py-2 text-xs text-[#8B624B]">
                  {keywords}
                </span>
              )}
            </div>
          )}
        </div>
      </section>

    </div>
  );
}
