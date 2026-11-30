import Link from 'next/link'
import { Search, MapPin, Calendar, Users, Star, ShieldCheck, Sparkles, ArrowRight, Heart } from 'lucide-react'
import { Button } from '@/components/ui/button'

const CATEGORIES = [
  { name: 'All Spaces', active: true },
  { name: 'Royal Weddings', active: false },
  { name: 'Heritage Palaces', active: false },
  { name: 'Grand Banquets', active: false },
  { name: 'Luxury Villas & Lawns', active: false },
  { name: 'Rooftop Terraces', active: false },
  { name: 'Corporate Galas', active: false },
]

const FEATURED_VENUES = [
  {
    id: 1,
    title: 'The Imperial Grand Ballroom & Lawns',
    location: 'Central Avenue, Delhi NCR',
    type: 'Luxury Banquet & Heritage Lawn',
    capacity: '500 - 2,500 Guests',
    price: '₹3,50,000',
    priceUnit: 'per evening',
    rating: 4.96,
    reviews: 142,
    badge: 'Premier Wedding Hall',
    imageUrl: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 2,
    title: 'Royal Palace Waterside Estate',
    location: 'Lake Pichola Road, Udaipur',
    type: 'Heritage Palace & Island Lawn',
    capacity: '200 - 1,200 Guests',
    price: '₹5,80,000',
    priceUnit: 'per day',
    rating: 4.98,
    reviews: 98,
    badge: 'Heritage Certified',
    imageUrl: 'https://images.unsplash.com/photo-1544077960-604201fe74bc?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 3,
    title: 'Leela Skyview Ballroom & Deck',
    location: 'Marine Drive, South Mumbai',
    type: 'Skyline Terrace & Grand Ballroom',
    capacity: '150 - 800 Guests',
    price: '₹4,20,000',
    priceUnit: 'per evening',
    rating: 4.92,
    reviews: 215,
    badge: 'Skyline View',
    imageUrl: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=800&q=80',
  },
]

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative pt-12 pb-20 px-6 max-w-[1440px] mx-auto w-full">
        {/* Subtle Luxury Gradient Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-80 bg-accent/5 blur-3xl rounded-full pointer-events-none -z-10" />

        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-accent/10 border border-accent/25 text-accent text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 fill-accent" />
            <span>Curated Luxury Event Spaces</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-foreground tracking-tight leading-[1.15]">
            Exceptional Venues for Life&apos;s <span className="text-accent underline decoration-accent/30 decoration-wavy underline-offset-8">Grandest Moments</span>
          </h1>

          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Discover royal wedding palaces, five-star banquet halls, and panoramic estate lawns tailored for celebrations of distinction.
          </p>
        </div>

        {/* Floating Luxury Filter Bar */}
        <div className="mt-10 max-w-4xl mx-auto bg-card border border-border/90 rounded-3xl p-3 sm:p-4 shadow-xl shadow-primary/4">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 divide-y sm:divide-y-0 sm:divide-x divide-border/60">
            {/* Location */}
            <div className="px-3 py-2">
              <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                Location
              </label>
              <div className="flex items-center gap-2 text-foreground font-semibold text-sm">
                <MapPin className="w-4 h-4 text-accent shrink-0" />
                <input
                  type="text"
                  placeholder="Where is the event?"
                  className="w-full bg-transparent border-none outline-none placeholder:text-muted-foreground text-sm font-semibold"
                />
              </div>
            </div>

            {/* Event Type / Date */}
            <div className="px-3 py-2">
              <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                Date
              </label>
              <div className="flex items-center gap-2 text-foreground font-semibold text-sm">
                <Calendar className="w-4 h-4 text-accent shrink-0" />
                <input
                  type="text"
                  placeholder="Select event date"
                  className="w-full bg-transparent border-none outline-none placeholder:text-muted-foreground text-sm font-semibold"
                />
              </div>
            </div>

            {/* Guests */}
            <div className="px-3 py-2">
              <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                Capacity
              </label>
              <div className="flex items-center gap-2 text-foreground font-semibold text-sm">
                <Users className="w-4 h-4 text-accent shrink-0" />
                <input
                  type="text"
                  placeholder="Guests (e.g. 500+)"
                  className="w-full bg-transparent border-none outline-none placeholder:text-muted-foreground text-sm font-semibold"
                />
              </div>
            </div>

            {/* Search CTA */}
            <div className="p-2 flex items-center">
              <Button
                variant="gold"
                className="w-full h-12 rounded-2xl font-bold shadow-md flex items-center justify-center gap-2 text-sm"
              >
                <Search className="w-4 h-4 stroke-[2.5]" />
                <span>Find Venues</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 mt-8 overflow-x-auto pb-2 scrollbar-none justify-start sm:justify-center">
          {CATEGORIES.map((category) => (
            <button
              key={category.name}
              className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                category.active
                  ? 'bg-primary text-primary-foreground border border-primary shadow-xs'
                  : 'bg-secondary/60 text-muted-foreground hover:text-foreground hover:bg-secondary border border-border/60'
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>
      </section>

      {/* Featured Venues Section */}
      <section className="py-12 px-6 max-w-[1440px] mx-auto w-full">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-accent mb-1 block">
              Handpicked Portfolio
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
              Featured Luxury Spaces
            </h2>
          </div>
          <Link
            href="/venues"
            className="text-xs font-bold text-accent hover:text-foreground flex items-center gap-1 uppercase tracking-wider transition-colors"
          >
            <span>Explore All Venues</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Venue Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {FEATURED_VENUES.map((venue) => (
            <div
              key={venue.id}
              className="group rounded-3xl bg-card border border-border/80 overflow-hidden shadow-lg shadow-primary/3 hover:shadow-2xl hover:border-accent/40 transition-all duration-300 flex flex-col"
            >
              {/* Image Container */}
              <div className="relative h-64 w-full overflow-hidden bg-muted">
                <img
                  src={venue.imageUrl}
                  alt={venue.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />
                
                {/* Badge */}
                <div className="absolute top-4 left-4">
                  <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-background/90 text-foreground backdrop-blur-md shadow-xs border border-border/40">
                    {venue.badge}
                  </span>
                </div>

                {/* Favorite button */}
                <button
                  aria-label="Save venue"
                  className="absolute top-4 right-4 w-9 h-9 rounded-full bg-background/80 hover:bg-background text-foreground backdrop-blur-md flex items-center justify-center transition-all shadow-xs cursor-pointer"
                >
                  <Heart className="w-4 h-4 text-muted-foreground hover:text-destructive transition-colors" />
                </button>

                {/* Rating */}
                <div className="absolute bottom-4 left-4 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-xs font-bold">
                  <Star className="w-3.5 h-3.5 fill-accent text-accent" />
                  <span>{venue.rating}</span>
                  <span className="text-white/70 text-[10px]">({venue.reviews})</span>
                </div>
              </div>

              {/* Content Body */}
              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                    <MapPin className="w-3.5 h-3.5 text-accent" />
                    <span>{venue.location}</span>
                  </div>

                  <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors leading-snug">
                    {venue.title}
                  </h3>

                  <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground font-medium">
                    <Users className="w-3.5 h-3.5 text-accent" />
                    <span>Capacity: {venue.capacity}</span>
                  </div>
                </div>

                {/* Price & Action */}
                <div className="pt-4 border-t border-border/70 flex items-center justify-between">
                  <div>
                    <div className="text-lg font-extrabold text-foreground">
                      {venue.price}{' '}
                      <span className="text-xs font-normal text-muted-foreground">
                        / {venue.priceUnit}
                      </span>
                    </div>
                  </div>

                  <Button
                    variant="default"
                    size="sm"
                    className="rounded-xl px-4 font-bold shadow-xs"
                  >
                    View Space
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Host Banner Section */}
      <section className="py-16 px-6 max-w-[1440px] mx-auto w-full">
        <div className="rounded-3xl bg-primary text-primary-foreground p-8 md:p-14 relative overflow-hidden shadow-2xl border border-accent/20">
          <div className="absolute top-0 right-0 w-96 h-96 bg-accent/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="relative z-10 max-w-2xl space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent/15 text-accent text-xs font-bold uppercase tracking-wider border border-accent/30">
              <ShieldCheck className="w-4 h-4" />
              <span>Verified Host Partnership</span>
            </span>

            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight text-white">
              Own a Luxury Venue or Heritage Banquet Space?
            </h2>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              List your banquet hall, royal estate, or rooftop lawn with BookMyVenue. Benefit from verified client leads, automated DigiLocker e-KYC validation, and swift bank payouts.
            </p>

            <div className="pt-2 flex flex-wrap gap-4">
              <Button
                variant="gold"
                size="lg"
                className="rounded-xl font-bold px-8 shadow-lg"
              >
                <Link href="/onboarding">Begin Host Registration</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
