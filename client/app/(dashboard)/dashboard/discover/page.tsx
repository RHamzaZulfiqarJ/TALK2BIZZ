"use client";

import { useState, type FormEvent } from "react";
import { MapPin, Search, Store } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, SampleDataNote } from "@/components/ui/card";
import { FormField, Input, Select } from "@/components/ui/form-field";
import { EmptyState } from "@/components/ui/states";

const BUSINESS_TYPES = [
  "Restaurant", "Cafe", "Bakery", "Salon", "Clinic", "Pharmacy", "Gym", "Tailor", "Education", "Auto repair", "Events",
];
const CITIES = ["Lahore", "Karachi", "Islamabad", "Rawalpindi"];

interface Criteria {
  industry: string;
  location: string;
  keywords: string;
}

const EMPTY: Criteria = { industry: "", location: "", keywords: "" };

export default function DiscoverPage() {
  const [criteria, setCriteria] = useState<Criteria>(EMPTY);
  const [submitted, setSubmitted] = useState<Criteria | null>(null);

  const canSearch = Boolean(criteria.industry || criteria.location || criteria.keywords.trim());

  function update(field: keyof Criteria, value: string) {
    setCriteria((current) => ({ ...current, [field]: value }));
  }

  function handleSearch(event: FormEvent) {
    event.preventDefault();
    if (canSearch) setSubmitted({ ...criteria, keywords: criteria.keywords.trim() });
  }

  function handleClear() {
    setCriteria(EMPTY);
    setSubmitted(null);
  }

  return (
    <div className="space-y-6">
      <SampleDataNote module="M5 Lead discovery" />

      <Card>
        <CardHeader title="Search" description="Choose a business type, a city, or both." />
        <CardContent>
          <form onSubmit={handleSearch} className="grid gap-4 md:grid-cols-[1fr_1fr_1.4fr_auto] md:items-end">
            <FormField label="Business type" htmlFor="industry">
              <Select id="industry" value={criteria.industry} onChange={(e) => update("industry", e.target.value)}>
                <option value="">Any type</option>
                {BUSINESS_TYPES.map((type) => (
                  <option key={type}>{type}</option>
                ))}
              </Select>
            </FormField>
            <FormField label="City" htmlFor="location">
              <Select id="location" value={criteria.location} onChange={(e) => update("location", e.target.value)}>
                <option value="">Any city</option>
                {CITIES.map((city) => (
                  <option key={city}>{city}</option>
                ))}
              </Select>
            </FormField>
            <FormField label="Keywords" htmlFor="keywords">
              <Input
                id="keywords"
                placeholder="e.g. home delivery, bridal"
                value={criteria.keywords}
                onChange={(e) => update("keywords", e.target.value)}
              />
            </FormField>
            <div className="flex gap-2">
              <Button type="submit" size="lg" disabled={!canSearch} className="px-4">
                <Search /> Search
              </Button>
              {(submitted || canSearch) && (
                <Button type="button" size="lg" variant="outline" onClick={handleClear}>
                  Clear
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader
          title="Results"
          description="Businesses found by your searches."
          action={<span className="font-mono text-xs text-muted-foreground">0 businesses</span>}
        />
        {submitted ? (
          <EmptyState
            icon={<Store className="size-[18px]" aria-hidden />}
            title="Search saved"
            description="Searching the sample businesses is added in module M5. These are the criteria that will be used:"
            action={
              <div className="flex flex-wrap justify-center gap-2">
                {[submitted.industry, submitted.location, submitted.keywords].filter(Boolean).map((value) => (
                  <span key={value} className="inline-flex h-7 items-center gap-1.5 rounded-md border bg-muted/50 px-2.5 text-xs">
                    {value === submitted.location && <MapPin className="size-3 text-muted-foreground" aria-hidden />}
                    {value}
                  </span>
                ))}
              </div>
            }
          />
        ) : (
          <EmptyState
            icon={<Search className="size-[18px]" aria-hidden />}
            title="No searches yet"
            description="Run a search above. Each business you find becomes a lead you can review."
          />
        )}
      </Card>
    </div>
  );
}
