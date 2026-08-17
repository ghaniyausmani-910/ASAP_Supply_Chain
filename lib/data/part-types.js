// Part-type registry — the vocabulary behind /part-type/[slug].
//
// A part type is a KIND of hardware ("Bearing Ball", "Circuit Breaker"), not a
// part number. Clicking one has to answer "what do you stock of this kind, and
// from whom?", so every name here gets its own listing page whose rows span
// manufacturers. The rows themselves are built in lib/data/catalogs.js — this
// module holds only the small, client-safe half (names, variants, slugs, hrefs)
// so a client component can link into the pages without pulling the whole
// catalog dataset into the browser bundle.
//
// Three surfaces feed off this list:
//   • the homepage "Top Selling Aviation Hardware" column (lib/data/home.js)
//   • the /aviation/part-type and /nsn/part-type directories (./directories)
//   • the "Popular Aircraft Part Types" rail on every inner page (./sidebar)
// Anything NOT registered here still routes to a pre-filled quote — see
// partTypeHref — so neither surface can produce a dead link.

// `variants` are the description suffixes a listing cycles through, e.g.
// "Bearing Ball, Rod End". They are what makes a page read as a real spread of
// stock rather than one part repeated, so keep 5-6 per type and keep them
// plausible for that hardware. Types without an entry fall back to
// DEFAULT_VARIANTS below.
const VARIANTS = {
  // --- Homepage "Top Selling Aviation Hardware", in the order shown there ---
  Compressor: ["Air Cycle Machine", "Bleed Air", "Cabin Pressurization", "Axial Stage", "Centrifugal", "Rotary Screw"],
  "Stud Bonded": ["Aluminum, Round Base", "Steel, Rectangular Base", "Flush Head", "Right-Angle Base", "Nylon, Adhesive Mount", "Insulated"],
  "Jumper Assy": ["Bonding, Braided", "Ground Strap", "Shielded, Twisted Pair", "Static Discharge", "Power Feed", "Coaxial"],
  "Pressure Switch": ["Differential", "Absolute", "Adjustable Setpoint", "Hermetically Sealed", "Hydraulic System", "Bleed Air"],
  Relay: ["Electromagnetic", "Solid State", "Latching", "Time Delay", "Contactor, DC", "Reverse Current"],
  Dipstick: ["Engine Oil", "Hydraulic Reservoir", "Gearbox", "Calibrated, Sight Gauge", "Locking Cap", "Transmission"],
  "Ignition System": ["Exciter Unit", "Igniter Plug", "Ignition Lead", "Magneto", "Dual-Channel Exciter", "Harness Assembly"],
  "Bearing Ball": ["Airframe Control, Self-Aligning", "Annular, Antifriction", "Rod End", "Angular Contact", "Deep Groove", "Double Row"],
  "Valve Assembly": ["Check, In-Line", "Solenoid, Two-Way", "Shutoff, Motor-Operated", "Pressure Relief", "Butterfly, Bleed Air", "Fuel Metering"],
  "Circuit Breaker": ["Thermal, 5 Amp", "Thermal, 10 Amp", "Trip-Free", "Push-Pull, Panel Mount", "Remote Control", "Three-Phase"],
  "Actuator Rotary": ["Electromechanical", "Hydraulic, Vane", "Pneumatic", "Geared, High-Torque", "Position-Feedback", "Flap Drive"],
  "Seal Ring": ["Preformed Packing, O-Ring", "Metallic, C-Section", "PTFE Backup", "Face Seal, Static", "Rotary Shaft", "High-Temperature"],

  // --- Directory seeds (PART_TYPE_SEEDS in ./directories) ---
  Adapter: ["Backshell, Strain Relief", "Flareless Tube", "Bulkhead Union", "Reducer", "Panel Mount", "Threaded"],
  Actuator: ["Linear, Electromechanical", "Hydraulic, Cylinder", "Pneumatic", "Ball Screw", "Position-Feedback", "Trim"],
  Antenna: ["VHF Blade", "GPS, Active", "DME L-Band", "Transponder", "ELT Whip", "SATCOM Panel"],
  Adhesive: ["Structural Epoxy", "Sealant, Two-Part", "Film, Cure-In-Place", "Anaerobic Threadlocker", "Cyanoacrylate", "Primer, Bonding"],
  Bearing: ["Airframe Control", "Rod End, Adjustable", "Spherical, Plain", "Sleeve, Flanged", "Roller, Tapered", "Needle"],
  Bracket: ["Mounting, Angle", "Clamp Support", "Panel, Formed", "Machined, Structural", "Cable Tray", "Shock Mount"],
  Bushing: ["Sleeve, Plain", "Flanged", "Self-Lubricating", "Reducer", "Insulating", "Shoulder"],
  Bolt: ["Shear Head", "Hex Head, Machine", "Close Tolerance", "Twelve-Point", "Eye", "Clevis"],
  Connector: ["Circular, Plug", "Circular, Receptacle", "Rectangular", "RF / Coax", "Bulkhead Feedthrough", "Contact, Crimp"],
  Clamp: ["Loop, Cushioned", "Hose, Worm Drive", "Band, T-Bolt", "Block, Two-Piece", "Bonding", "Support, Tube"],
  Controller: ["Electronic Engine", "Cabin Temperature", "Lighting", "Fuel Quantity", "Motor Drive", "Bus Power"],
  Fastener: ["Blind Rivet", "Nutplate", "Panel, Quarter-Turn", "Hi-Lok Pin", "Collar", "Captive Screw"],
  Fitting: ["Flareless Union", "Elbow, 90 Degree", "Tee, Reducing", "Bulkhead", "Swivel", "Cap, Tube"],
  Filter: ["Hydraulic, In-Line", "Fuel, Element", "Air, Cabin", "Oil, Spin-On", "EMI Line", "Screen, Reusable"],
  Flange: ["Split, Hydraulic", "Duct, Bolted", "Blind", "Weld Neck", "Adapter", "Retaining"],
  Gasket: ["Sheet, Compressed", "Metallic, Spiral Wound", "Silicone, Molded", "Duct, High-Temperature", "Cork-Nitrile", "Conductive EMI"],
  Gyroscope: ["Rate, Solid State", "Attitude Reference", "Directional", "Ring Laser", "Fiber Optic", "Vertical"],
  Grommet: ["Edging, Nylon", "Silicone, Round", "Caterpillar Strip", "Firewall", "Cable Entry", "Rubber, Slotted"],
  "Pitot Tube": ["Heated, Mast", "Static Port", "Combined Pitot-Static", "Drain Assembly", "Cover, Warning Flag", "Probe Heater"],
  Pin: ["Cotter", "Clevis", "Spring, Slotted", "Dowel", "Quick-Release", "Roll"],
  Primer: ["Epoxy, Corrosion-Inhibiting", "Wash, Etch", "Zinc Chromate", "Bonding, Surface", "Fuel Tank", "Two-Part"],
  Regulator: ["Pressure, Oxygen", "Cabin Pressure", "Voltage", "Fuel, Metering", "Bleed Air", "Flow Control"],
  "Retaining Ring": ["External, Spiral", "Internal, Basic", "E-Style", "Bowed", "Constant Section", "Beveled"],
  Sensor: ["Temperature, RTD", "Proximity, Inductive", "Air Data", "Pressure, Transducer", "Position, LVDT", "Fire Detection"],
  Switch: ["Toggle, Two-Position", "Push-Button, Panel Mount", "Rotary, Multi-Deck", "Micro, Lever", "Limit", "Rocker, Lighted"],
  Spacer: ["Sleeve, Aluminum", "Shim, Laminated", "Standoff, Threaded", "Washer, Thick", "Insulating", "Machined"],
  Seal: ["O-Ring, Preformed", "Lip, Rotary Shaft", "Face, Static", "Boot, Bellows", "Gasket, Bonded", "Backup Ring"],
  Transducer: ["Pressure, Absolute", "Position, Linear", "Torque", "Vibration, Accelerometer", "Temperature", "Fuel Flow"],
  Terminal: ["Lug, Ring", "Block, Barrier", "Splice, Butt", "Stud, Power", "Quick-Disconnect", "Grounding"],
  Timer: ["Delay, Electronic", "Flasher, Anti-Collision", "Interval, Cycling", "Elapsed Time Indicator", "Sequencing", "Solid State"],
  Transmitter: ["Fuel Quantity", "Pressure", "Temperature", "Position, Synchro", "Torque", "Oil Level"],
  Valve: ["Check, In-Line", "Shutoff, Motor-Operated", "Solenoid", "Relief, Pressure", "Butterfly", "Metering"],
  Vent: ["Fuel Tank, Flame Arrestor", "Cabin, Adjustable", "Pressure Relief Panel", "Drain, Static", "Duct, Louvered", "Scoop"],

  // --- "Popular Aircraft Part Types" rail (./sidebar), the names it adds ---
  "Smoke Detector": ["Cargo Bay, Photoelectric", "Lavatory", "Ionization", "Duct-Mounted", "Loop Sensor", "Control Unit"],
  "Charger Battery": ["Nickel-Cadmium", "Lead-Acid, Sealed", "Lithium-Ion", "Constant-Current", "Ground Power Unit", "Trickle"],
  Hilok: ["Pin, Shear", "Pin, Tension", "Collar, Aluminum", "Collar, Steel", "Titanium Pin", "Flush Head"],
  "Gyroscope Displacement": ["Vertical Reference", "Directional", "Rate-Integrating", "Two-Axis", "Free", "Caged"],
  "Inertial Reference Unit": ["Ring Laser", "Fiber Optic", "Air Data Combined", "Three-Axis", "Strapdown", "Navigation Grade"],
  "Cushion Seat": ["Bottom, Economy", "Back, Economy", "Fire-Blocking Layer", "Foam, Molded", "Cover Assembly", "Crew"],
};

const DEFAULT_VARIANTS = ["Type I", "Class B", "Series 3", "Rev C", "MS Standard", "NAS Standard"];

// Every registered part type, in a stable order (homepage 12 first — the order
// they appear in lib/data/home.js — then the directory seeds).
export const partTypeNames = Object.keys(VARIANTS);

export function partTypeSlug(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const BY_SLUG = new Map(partTypeNames.map((name) => [partTypeSlug(name), name]));

export const partTypeSlugs = [...BY_SLUG.keys()];

// null for anything unregistered — callers fall back to a quote rather than 404.
export function getPartType(slug) {
  const name = BY_SLUG.get(slug);
  if (!name) return null;
  return { name, slug, variants: VARIANTS[name] || DEFAULT_VARIANTS };
}

// The one link builder for "this kind of part". Registered types go to their
// listing; everything else keeps the site's never-a-dead-end rule and lands on
// a pre-filled quote.
export function partTypeHref(name) {
  const slug = partTypeSlug(name);
  return BY_SLUG.has(slug) ? `/part-type/${slug}` : `/rfq/search?partno=${encodeURIComponent(name)}`;
}
