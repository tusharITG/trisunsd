/* Project Sunrise — module deep-dive content. Sources: discovery call, answer sheet, client's latest reply. */
window.PS_MODULES = {
  storefront: {
    title: "Storefront & B2B", chip: "Shopify Plus native B2B",
    intro: "A public catalog anyone can browse and price, with an account required to move from browsing to transacting.",
    sections: [
      { eyebrow: "What it does", blocks: [
        { t:"list", items:[
          "A public storefront where the full catalog and per-kilogram pricing are visible to everyone, with specs, packaging options, and documents on each product page.",
          "An account is required to go further — to request samples or raise a PO. Browsing is open; transacting is gated.",
          "Launch is deliberately tight: two categories (Citrus Oils, Botanical Extracts), ~16 products, English only, in a design that carries over the pilot's look." ] }
      ]},
      { eyebrow: "How we build it", blocks: [
        { t:"chips", items:["Shopify Plus","native B2B company accounts","custom Liquid theme","metafields","metaobjects"] },
        { t:"para", text:"Storefront on a custom Liquid theme that reuses the pilot's visual language. Public catalog and pricing need no gating; the gate sits at the transact step." },
        { t:"para", text:"Buyer accounts use Shopify's native B2B company model — a company with one or more contacts. This gives the account-to-transact gate, per-company order history, and the framework the quote step plugs into, without building auth from scratch." },
        { t:"para", text:"Products carry their trade attributes as metafields; shared, reusable data (e.g. a supplier/origin record) is modelled as metaobjects referenced from products." },
        { t:"para", text:"Availability is handled exactly as Trisun does today — manually. No live inventory counts: a simple per-product status drives a badge, and products are published/unpublished by staff via a one-click admin control." }
      ]},
      { eyebrow: "Data model", blocks: [
        { t:"kv", heading:"Product (native)", rows:[["title","text"],["price","per-kg amount"],["variants","packaging options — barrel / demijohn / bottle"]] },
        { t:"kv", heading:"Product metafields", rows:[["grade","text"],["spec","file_reference"],["cas_no","text"],["hs_code","text"],["origin","text / metaobject ref"],["availability_status","enum — In stock / Indicative"],["hazmat","boolean"]] },
        { t:"kv", heading:"Supplier (metaobject, internal)", rows:[["name","text"],["country","text"],["—","internal-only, not exposed to buyers"]] }
      ]},
      { eyebrow: "Flow & automation", blocks: [
        { t:"steps", items:[
          "Visitor browses the public catalog and sees per-kg pricing and specs.",
          "To request a sample or raise a PO, they create / log into a company account.",
          "Trisun approves the account (manual, today's practice) to unlock transacting.",
          "Catalog/availability updates are made by staff via the status control." ] }
      ]},
      { eyebrow: "Integrations", blocks: [
        { t:"para", text:"None required for the storefront itself in Phase 1. Account and order data become the feed for the OneView finance integration." }
      ]},
      { eyebrow: "Constraints & honest notes", blocks: [
        { t:"note", text:"Availability is curated by hand and updated periodically — it reflects what Trisun knows is available with suppliers, not a live stock feed. The badge sets expectations; it is not a real-time guarantee." },
        { t:"note", text:"Buyer-account approval criteria are still open with Trisun. We wire the gate now and apply whatever rule they confirm." }
      ]},
      { eyebrow: "When OneView becomes master (Phase 2)", blocks: [
        { t:"para", text:"Catalog, pricing, and customer records can originate in OneView and sync to the storefront. The store stays the same; its source of truth shifts behind it." }
      ]}
    ]
  },

  pricing: {
    title: "Pricing & quote", chip: "Draft orders + invoices",
    intro: "The buyer's PO becomes a live, controlled quote that we finalize with logistics after sampling.",
    sections: [
      { eyebrow: "What it does", blocks: [
        { t:"list", items:[
          "Each product shows an EXW base price (per kg), built from product, quantity, quality, availability, and the chosen Incoterm.",
          "The buyer raises a PO and selects an Incoterm. The amount is shown on EXW terms, with a clear note that it will be updated with logistics after sample approval.",
          "After approval we share the full landed offer; the buyer accepts it or handles logistics themselves (a more EXW-side term).",
          "Terms beyond FOB are finalized only after samples are approved." ] }
      ]},
      { eyebrow: "How we build it", blocks: [
        { t:"chips", items:["draft orders","draftOrderCreate","draftOrderCalculate","draftOrderInvoiceSend","custom PO form","Shopify Functions"] },
        { t:"para", text:"The quote is a Shopify draft order. Since Shopify has no native buyer-initiated request-for-quote, the PO is captured by a custom storefront form that calls draftOrderCreate for the buyer's company, capturing line items, quantities, and the selected Incoterm." },
        { t:"para", text:"The displayed EXW figure uses the product base price; the Incoterm is stored on the draft so logistics can be added against it later. We lock the draft's prices to hold the quoted EXW figure even if catalog prices change." },
        { t:"para", text:"After sample approval, Trisun adds logistics as a custom line item (manually priced from the forwarder quote for that Incoterm/destination) and re-issues the offer. Logistics is quoted separately, not bundled — so there is no automated landed-cost engine, by design." },
        { t:"para", text:"draftOrderInvoiceSend issues the payable offer with a secure checkout link once the buyer accepts." }
      ]},
      { eyebrow: "Data model", blocks: [
        { t:"kv", heading:"DraftOrder (native)", rows:[["line items","per-kg products"],["incoterm","line-item attribute"],["price lock","on"],["note","PO number"]] },
        { t:"kv", heading:"Logistics", rows:[["custom line item","label + amount, added post-approval"]] },
        { t:"kv", heading:"Quote state (metaobject)", rows:[["status","awaiting_sample → logistics_priced → offer_sent → accepted"]] }
      ]},
      { eyebrow: "Flow & automation", blocks: [
        { t:"diagram", text:"Browse (EXW) → PO + Incoterm → [sampling] → logistics priced → full offer → accept / self-ship → invoice → pay" },
        { t:"steps", items:[
          "Buyer submits the PO form with products, quantities, and Incoterm.",
          "System creates a price-locked draft order; amount shown EXW with the \u201clogistics to follow\u201d note.",
          "Sampling runs; meanwhile Trisun obtains the forwarder logistics quote.",
          "Trisun adds the logistics line; the full landed offer is presented.",
          "Buyer accepts, or opts to self-handle logistics (logistics line removed / Incoterm adjusted).",
          "draftOrderInvoiceSend issues the invoice + checkout link; payment completes the order." ] }
      ]},
      { eyebrow: "Integrations", blocks: [
        { t:"para", text:"Forwarder logistics pricing is entered by Trisun (manual today). The completed order/invoice flows to OneView." }
      ]},
      { eyebrow: "Constraints & honest notes", blocks: [
        { t:"note", text:"Shopify has no native buyer-initiated request-for-quote and no quote workflow layer (queue, status, versions). We build the PO form and a lightweight status layer (metaobject + Flow) on top of native draft orders." },
        { t:"note", text:"Landed cost is finalized manually from forwarder quotes after sampling — there is no real-time duty/landed-cost calculator, which matches how Trisun actually prices." }
      ]},
      { eyebrow: "When OneView becomes master (Phase 2)", blocks: [
        { t:"para", text:"Pricing logic and the quote/order record can be owned by OneView, with the store rendering ERP-calculated prices and exchanging quote state through the integration layer." }
      ]}
    ]
  },

  sampling: {
    title: "Sampling & QA", chip: "Custom workflow + Flow",
    intro: "Three ways for a buyer to validate quality before committing — sample, COA, or waive.",
    sections: [
      { eyebrow: "What it does", blocks: [
        { t:"para", text:"After the PO, the buyer chooses one of three paths:" },
        { t:"list", items:[
          "A — Physical sample: a representative sample ships (first one free, at Trisun's expense, DHL default). Approve or reject on receipt.",
          "B — Representative COA: a certificate of analysis per relevant batch, in place of a physical sample — enough to replace samples for many buyers.",
          "C — Waive: skip both and proceed straight to payment before shipment." ] },
        { t:"para", text:"Approval is on receipt, dated by the DHL proof of delivery; the agreed window is 14 business days from delivery. Further samples beyond the first are at the buyer's cost." }
      ]},
      { eyebrow: "How we build it", blocks: [
        { t:"chips", items:["Sample request metaobject","Shopify Flow","Batch COA metaobject","file_reference"] },
        { t:"para", text:"A custom sampling workflow sits on the draft order. A Sample request metaobject tracks path, status, dates, sample count, and the POD reference. The path choice routes the draft to the right next step." },
        { t:"list", items:[
          "Path A: a sample dispatch is logged; on POD, the 14-business-day clock starts; approve/reject is recorded; rejection can trigger a paid additional sample.",
          "Path B: the relevant Batch COA entries (file + batch no. + date) are shared with the approved buyer; acceptance advances the draft.",
          "Path C: the draft advances straight to invoicing." ] },
        { t:"para", text:"Shopify Flow automates the status transitions, the clock, and reminder notifications." }
      ]},
      { eyebrow: "Data model", blocks: [
        { t:"kv", heading:"Sample request (metaobject)", rows:[["path","A / B / C"],["status","requested → shipped → delivered → approved/rejected"],["dispatched_at","date"],["pod_ref","DHL POD"],["pod_at","date"],["decision_at","date"],["sample_count","int"]] },
        { t:"kv", heading:"Batch COA (metaobject)", rows:[["batch_no","text"],["issued_at","date"],["coa_file","file_reference"],["product","product_reference"]] }
      ]},
      { eyebrow: "Flow & automation", blocks: [
        { t:"diagram", text:"PO ──┬── A  ship sample → POD → 14 business days → approve / reject\n     ├── B  representative COA per batch → accept\n     └── C  waive → straight to payment" },
        { t:"steps", items:[
          "Buyer selects path A / B / C on their draft order.",
          "A: log dispatch (free first sample, DHL) → record POD → start 14-day window → capture decision. B: share batch COA(s) → capture acceptance. C: advance to invoice.",
          "Flow sends reminders inside the window and flags expiry / no-response for staff.",
          "On approval/acceptance, the draft proceeds to logistics pricing and invoicing." ] }
      ]},
      { eyebrow: "Integrations", blocks: [
        { t:"para", text:"DHL for sample dispatch and the POD that dates the clock (tracking/POD entered by staff or via DHL tooling)." }
      ]},
      { eyebrow: "Constraints & honest notes", blocks: [
        { t:"note", text:"There is no off-the-shelf \u201c3-path sampling\u201d feature; this is a custom workflow built with metaobjects + Flow on top of the draft order." },
        { t:"note", text:"Behaviour on buyer silence at day 14 (auto-expire vs. reminder cadence) is to be confirmed with Trisun; we implement their chosen rule." }
      ]},
      { eyebrow: "When OneView becomes master (Phase 2)", blocks: [
        { t:"para", text:"Sample/QA state can be mirrored to OneView for finance/ops visibility; the workflow itself stays in the store." }
      ]}
    ]
  },

  payments: {
    title: "Payments", chip: "PayPal + gateway · LC / wire",
    intro: "A trade-grade payment stack chosen around an Israel-registered entity.",
    sections: [
      { eyebrow: "What it does", blocks: [
        { t:"list", items:[
          "Online: PayPal and cards (via a dedicated gateway). Offline: letters of credit and bank transfer against invoice. Currencies: USD and EUR.",
          "Credit terms are offered only against collateral and insurer approval — handled case by case, not self-serve." ] }
      ]},
      { eyebrow: "How we build it", blocks: [
        { t:"chips", items:["PayPal","third-party / local gateway","Markets (USD/EUR)","draft-order invoice","mark-as-paid","payment terms"] },
        { t:"para", text:"Because the billing entity is Israel-registered, Shopify Payments is not available (it covers ~39 countries; Israel is not among them). So the online stack is PayPal + a dedicated third-party / local gateway (a global processor with Israel support, or a local acquirer)." },
        { t:"para", text:"Offline methods (LC, bank transfer) run through the draft-order invoice: the checkout link is sent, and once funds clear out-of-band the order is marked as paid — which fits the offline-settlement reality." },
        { t:"para", text:"Multi-currency (USD/EUR) via Markets. Net terms use Shopify's native payment terms where a buyer is approved for them." }
      ]},
      { eyebrow: "Data model", blocks: [
        { t:"kv", heading:"Order (native)", rows:[["currency","USD / EUR"],["payment_terms","if approved"],["financial_status","native"]] },
        { t:"kv", heading:"Company (native)", rows:[["credit / terms flags","set only after collateral + insurer approval"]] }
      ]},
      { eyebrow: "Flow & automation", blocks: [
        { t:"steps", items:[
          "Accepted offer → draftOrderInvoiceSend issues invoice + checkout link.",
          "Online: buyer pays via PayPal/card; order completes automatically.",
          "Offline (LC / wire): buyer settles out-of-band; staff mark the order paid on confirmation.",
          "Approved-terms buyers see their net terms applied automatically." ] }
      ]},
      { eyebrow: "Integrations", blocks: [
        { t:"para", text:"Gateway + PayPal for card/online capture. Settlement and invoices flow to OneView. No held-funds escrow engine (not in scope)." }
      ]},
      { eyebrow: "Constraints & honest notes", blocks: [
        { t:"note", text:"Shopify Payments cannot be used by an Israel-registered entity; the stack above is the correct, trade-appropriate alternative — not a workaround." },
        { t:"note", text:"Letters of credit and bank transfers are inherently offline/manual; the store issues the invoice and reconciles on confirmation rather than auto-capturing." }
      ]},
      { eyebrow: "When OneView becomes master (Phase 2)", blocks: [
        { t:"para", text:"Invoicing and receivables can be owned by OneView; the store hands off payment/settlement events to the ERP." }
      ]}
    ]
  },

  documents: {
    title: "Documents", chip: "Metafields + order files",
    intro: "The supplier's shipment documents and Trisun's invoice, shown to the buyer on their order.",
    sections: [
      { eyebrow: "What it does", blocks: [
        { t:"list", items:[
          "Per shipment, the supplier produces the COA, certificate of origin, commercial invoice, packing list, and bill of lading / air waybill. The buyer sees them all, alongside Trisun's invoice.",
          "Tracking is produced by the supplier and shared with the buyer. Verified delivery = customs cleared." ] },
        { t:"para", text:"This mirrors the client's stated approach exactly — no document is hidden or altered." }
      ]},
      { eyebrow: "How we build it", blocks: [
        { t:"chips", items:["Shipment documents metaobject","file_reference","order metafields","customer-account order view"] },
        { t:"para", text:"Each shipment's document set is modelled as a Shipment documents metaobject (a row of file_reference fields) linked to the order/fulfilment. Staff upload the supplier-provided files (and Trisun's invoice) to the shipment record." },
        { t:"para", text:"The buyer sees the documents on their order page in their company account — each file listed and downloadable, grouped by shipment (one order can have several per-offer shipments)." },
        { t:"para", text:"Batch COAs reuse the Batch COA metaobject from sampling where relevant." }
      ]},
      { eyebrow: "Data model", blocks: [
        { t:"kv", heading:"Shipment documents (metaobject)", rows:[["order","order_reference"],["offer_ref","text"],["coa","file_reference"],["certificate_of_origin","file_reference"],["commercial_invoice","file_reference"],["packing_list","file_reference"],["bl_awb","file_reference"],["trisun_invoice","file_reference"]] },
        { t:"kv", heading:"Fulfilment", rows:[["tracking_no","text"],["carrier","text"]] }
      ]},
      { eyebrow: "Flow & automation", blocks: [
        { t:"steps", items:[
          "Supplier sends the document set + tracking for an offer's shipment to Trisun.",
          "Staff attach the files (and Trisun's invoice) to that shipment's record on the order.",
          "The buyer sees the full set on their order page; new files appear as each per-offer shipment is documented." ] }
      ]},
      { eyebrow: "Integrations", blocks: [
        { t:"para", text:"Documents originate with suppliers (off-platform) and are attached by staff in Phase 1. Invoice/finance data flows to OneView." }
      ]},
      { eyebrow: "Constraints & honest notes", blocks: [
        { t:"note", text:"In Phase 1 documents are uploaded by Trisun staff from what suppliers send; there is no supplier portal feeding them automatically (not in scope)." }
      ]},
      { eyebrow: "When OneView becomes master (Phase 2)", blocks: [
        { t:"para", text:"Document and invoice records can be owned/issued from OneView and surfaced on the store, reducing manual upload." }
      ]}
    ]
  },

  fulfilment: {
    title: "Fulfilment", chip: "Per-offer · POD",
    intro: "Suppliers ship directly; every offer ships and tracks on its own.",
    sections: [
      { eyebrow: "What it does", blocks: [
        { t:"list", items:[
          "Trisun holds no stock; suppliers fulfil directly (drop-ship). An order may include items from multiple suppliers, but each offer is shipped on its own — separate shipments, tracking, and documents.",
          "Tracking comes from the supplier and is relayed to the buyer. Verified delivery = customs cleared." ] }
      ]},
      { eyebrow: "How we build it", blocks: [
        { t:"chips", items:["per-offer fulfilment","manual fulfilment","tracking on fulfilment","custom \u201ccustoms cleared\u201d status"] },
        { t:"para", text:"Each offer in an order is its own fulfilment record. Staff fulfil per offer as suppliers ship, entering the supplier's tracking number/carrier on that fulfilment so the buyer sees it." },
        { t:"para", text:"A custom \u201ccustoms cleared\u201d milestone marks verified delivery (a status/metafield on the fulfilment), distinct from \u201cshipped\u201d — because for this trade, cleared customs is the meaningful delivered state." },
        { t:"para", text:"No inventory deduction (Trisun tracks no stock)." }
      ]},
      { eyebrow: "Data model", blocks: [
        { t:"kv", heading:"Fulfilment (native, one per offer)", rows:[["tracking_no","text"],["carrier","text"],["status","shipped → in transit → customs cleared"]] },
        { t:"kv", heading:"Order", rows:[["fulfilments","one per offer / supplier"]] }
      ]},
      { eyebrow: "Flow & automation", blocks: [
        { t:"steps", items:[
          "Order confirmed → split conceptually by offer/supplier.",
          "As each supplier ships, staff create that offer's fulfilment with the supplier's tracking.",
          "Buyer sees per-offer tracking on the order; status advances to \u201ccustoms cleared\u201d on confirmation = verified delivery." ] },
        { t:"para", text:"Shopify Flow can notify the buyer on each fulfilment/status change." }
      ]},
      { eyebrow: "Integrations", blocks: [
        { t:"para", text:"Supplier tracking/docs arrive off-platform and are entered by staff in Phase 1. EDI with larger suppliers (e.g. SPS Commerce / Crstl) is a later option, not Phase-1 scope." }
      ]},
      { eyebrow: "Constraints & honest notes", blocks: [
        { t:"note", text:"Phase-1 fulfilment is staff-mediated: Trisun issues POs to suppliers and enters the tracking/documents suppliers return. There is no automated supplier feed (no portal in scope)." }
      ]},
      { eyebrow: "When OneView becomes master (Phase 2)", blocks: [
        { t:"para", text:"Fulfilment/PO status can be driven from OneView; supplier integration (EDI or direct) can be added to reduce manual entry." }
      ]}
    ]
  },

  integration: {
    title: "Integration", chip: "Admin API + webhooks",
    intro: "A custom middleware layer connects the store to OneView — finance first, full master later.",
    sections: [
      { eyebrow: "What it does", blocks: [
        { t:"list", items:[
          "The store integrates with OneView, the group's ERP (used on the financial side). In Phase 1, paid orders, invoices, and customer/financial data flow from the store into OneView (one-way, finance-focused).",
          "OneView is intended to become the master system in Phase 2, at which point the sync becomes two-way and OneView owns products/pricing/customers/orders." ] }
      ]},
      { eyebrow: "How we build it", blocks: [
        { t:"chips", items:["Shopify Admin API 2026-04","webhooks","custom middleware","coordinated with ONE Technologies"] },
        { t:"para", text:"A custom middleware service listens to Shopify webhooks (order paid/created, customer created) and reads via the Admin API, transforming and posting the relevant records into OneView." },
        { t:"para", text:"OneView is ONE Technologies' proprietary Israeli ERP; there is no off-the-shelf Shopify connector, so the integration is custom and scoped jointly with ONE against OneView's web services (REST/SOAP/file-based). The data-ownership map is defined up front." }
      ]},
      { eyebrow: "Data model", blocks: [
        { t:"kv", heading:"Synced entities (Phase 1, one-way → OneView)", rows:[["Order","paid"],["Invoice","issued"],["Customer / Company","records"]] },
        { t:"kv", heading:"Middleware", rows:[["mapping / queue","retry + idempotency"],["idempotency keys","so a webhook retry doesn't double-post"]] }
      ]},
      { eyebrow: "Flow & automation", blocks: [
        { t:"diagram", text:"Shopify ──(orders / invoices / customers, one-way)──▶ Middleware ──▶ OneView (group accounting)" },
        { t:"steps", items:[
          "Order is paid → Shopify fires a webhook.",
          "Middleware fetches full order/invoice/customer detail via the Admin API.",
          "It maps fields to OneView's schema and posts them; failures retry idempotently." ] }
      ]},
      { eyebrow: "Integrations", blocks: [
        { t:"para", text:"This module is the integration. The dependency is ONE Technologies for OneView's API surface and field definitions." }
      ]},
      { eyebrow: "Constraints & honest notes", blocks: [
        { t:"note", text:"There is no prebuilt Shopify\u2194OneView connector. Scope and timeline depend on OneView's API surface, which we confirm with ONE Technologies. Phase 1 keeps it one-way (finance) precisely to de-risk this." }
      ]},
      { eyebrow: "When OneView becomes master (Phase 2)", blocks: [
        { t:"para", text:"The middleware becomes bidirectional: OneView pushes products, pricing, and customers to the store and receives orders back; conflict rules and a per-entity system-of-record are defined as part of that phase." }
      ]}
    ]
  },

  compliance: {
    title: "Compliance", chip: "Markets + product flags",
    intro: "Market access follows Israeli regulation, and hazardous materials are flagged at the product.",
    sections: [
      { eyebrow: "What it does", blocks: [
        { t:"list", items:[
          "Market access follows Israeli regulation: restricted countries are not served — Iran, Yemen, Syria, Lebanon, Iraq.",
          "Hazardous materials are flagged on the product record, so the right handling applies (some raw materials are transport-regulated)." ] }
      ]},
      { eyebrow: "How we build it", blocks: [
        { t:"chips", items:["Markets","geo restriction","hazmat boolean metafield"] },
        { t:"para", text:"Use Markets to control where the store sells — restricted countries are excluded so the store does not offer or ship to them (storefront-level geo control)." },
        { t:"para", text:"A hazmat boolean metafield on the product marks regulated materials; it surfaces in the spec and flags special-handling needs in the sampling/fulfilment steps." }
      ]},
      { eyebrow: "Data model", blocks: [
        { t:"kv", heading:"Markets", rows:[["included / excluded","blocked: IR, YE, SY, LB, IQ"]] },
        { t:"kv", heading:"Product metafield", rows:[["hazmat","boolean"]] }
      ]},
      { eyebrow: "Flow & automation", blocks: [
        { t:"steps", items:[
          "Markets configured to exclude restricted countries; the store does not present/sell to them.",
          "hazmat-flagged products carry the flag through sampling and fulfilment so handling / carrier choice accounts for it." ] }
      ]},
      { eyebrow: "Integrations", blocks: [
        { t:"para", text:"None required in Phase 1." }
      ]},
      { eyebrow: "Constraints & honest notes", blocks: [
        { t:"note", text:"Geo-controls operate at the storefront/market level (where the store sells and ships). They are the confirmed compliance scope; anything beyond market-level control is not part of the current scope." }
      ]},
      { eyebrow: "When OneView becomes master (Phase 2)", blocks: [
        { t:"para", text:"Market and product compliance flags can be governed centrally from OneView and reflected on the store." }
      ]}
    ]
  }
};