/* ==========================================================================
 * ##########################################################################
 * ##                                                                      ##
 * ##   A-ONE-NET SITE SETTINGS                                            ##
 * ##   THE ONE AND ONLY PLACE TO EDIT DETAILS FOR THE WHOLE WEBSITE       ##
 * ##                                                                      ##
 * ##########################################################################
 *
 * All five pages (Home, Plans, Coverage, Support, Contact) load this file
 * before js/app.js and read every changeable detail from the block below.
 *
 *   - Change only the text between the quotes, or the numbers.
 *   - Keep the commas, quotes and brackets exactly as they are.
 *   - Every value below is an obvious placeholder. Replace all of them
 *     before going live.
 *   - Save the file and upload js/config.js again. Nothing else changes.
 * ========================================================================== */
window.A1N_CONFIG = { // Master settings object. Every page of the site reads its details from here.

  loginUrl: "PUT-YOUR-LOGIN-URL-HERE", // Customer login page shown inside the Sign In pop-up. Use a full secure web address (https) or a path on this site such as /login/ or login.php.
  speedTestUrl: "PUT-YOUR-SPEED-TEST-URL-HERE", // Speed test page opened by every Speed Test button. Use a full secure web address (https) or a path on this site such as /speed/.

  supportPhone: "+00 00000 00000", // Support phone number shown on Support, Contact and in the footer. Becomes a tap-to-call link once it is a real number.
  supportEmail: "support-at-your-domain-here", // Support email address. It becomes a clickable mail link once it contains an at sign.
  supportHours: "Mon to Sat, 00:00 to 00:00", // Support timings shown beside the phone and email details.

  officeAddress: [ // Office address, one line per entry. Add or remove lines as needed.
    "PUT-YOUR-OFFICE-NAME-HERE", // Address line 1 (placeholder).
    "00 Placeholder Street, Sample Locality", // Address line 2 (placeholder).
    "Sample City, Sample State 000000" // Address line 3 (placeholder).
  ], // End of the office address lines.

  plans: [ // Broadband plans. Add, remove or reorder freely. Set popular to true on exactly one plan.
    { // Plan 1 starts here.
      name: "Spark", // Plan name shown on the card.
      speed: 50, // Download speed in Mbps (number only).
      data: "Unlimited", // Data allowance text shown on the card.
      validity: "30 days", // Plan validity text shown on the card.
      price: 499, // Price in Indian Rupees (number only, the rupee symbol is added automatically).
      popular: false, // Set to true to show the Most Popular badge on this plan.
      features: ["Ideal for 1 to 3 devices", "Smooth HD streaming", "Wi-Fi router support"] // Short bullet points listed on the card.
    }, // Plan 1 ends here.
    { // Plan 2 starts here.
      name: "Flow", // Plan name shown on the card.
      speed: 100, // Download speed in Mbps (number only).
      data: "Unlimited", // Data allowance text shown on the card.
      validity: "30 days", // Plan validity text shown on the card.
      price: 699, // Price in Indian Rupees (number only, the rupee symbol is added automatically).
      popular: false, // Set to true to show the Most Popular badge on this plan.
      features: ["Ideal for 3 to 5 devices", "Video calls and online classes", "Wi-Fi router support"] // Short bullet points listed on the card.
    }, // Plan 2 ends here.
    { // Plan 3 starts here.
      name: "Surge", // Plan name shown on the card.
      speed: 200, // Download speed in Mbps (number only).
      data: "Unlimited", // Data allowance text shown on the card.
      validity: "30 days", // Plan validity text shown on the card.
      price: 899, // Price in Indian Rupees (number only, the rupee symbol is added automatically).
      popular: true, // Set to true to show the Most Popular badge on this plan.
      features: ["Ideal for 5 to 8 devices", "4K streaming without buffering", "Priority installation"] // Short bullet points listed on the card.
    }, // Plan 3 ends here.
    { // Plan 4 starts here.
      name: "Turbo", // Plan name shown on the card.
      speed: 300, // Download speed in Mbps (number only).
      data: "Unlimited", // Data allowance text shown on the card.
      validity: "30 days", // Plan validity text shown on the card.
      price: 1199, // Price in Indian Rupees (number only, the rupee symbol is added automatically).
      popular: false, // Set to true to show the Most Popular badge on this plan.
      features: ["Built for gaming and creators", "Very low latency", "Fast cloud backups"] // Short bullet points listed on the card.
    }, // Plan 4 ends here.
    { // Plan 5 starts here.
      name: "Apex", // Plan name shown on the card.
      speed: 500, // Download speed in Mbps (number only).
      data: "Unlimited", // Data allowance text shown on the card.
      validity: "30 days", // Plan validity text shown on the card.
      price: 1599, // Price in Indian Rupees (number only, the rupee symbol is added automatically).
      popular: false, // Set to true to show the Most Popular badge on this plan.
      features: ["Ideal for large homes", "10+ devices at full speed", "Priority support line"] // Short bullet points listed on the card.
    } // Plan 5 ends here.
  ], // End of the plans list.

  coverageAreas: [ // Service areas shown as a list and as pins on the coverage map (the map shows the first 12). Add or remove names freely.
    "Sample Area One", // Coverage area 1 (placeholder name).
    "Sample Area Two", // Coverage area 2 (placeholder name).
    "Sample Area Three", // Coverage area 3 (placeholder name).
    "Sample Area Four", // Coverage area 4 (placeholder name).
    "Sample Area Five", // Coverage area 5 (placeholder name).
    "Sample Area Six", // Coverage area 6 (placeholder name).
    "Sample Area Seven", // Coverage area 7 (placeholder name).
    "Sample Area Eight", // Coverage area 8 (placeholder name).
    "Sample Area Nine", // Coverage area 9 (placeholder name).
    "Sample Area Ten" // Coverage area 10 (placeholder name).
  ] // End of the coverage areas list.

}; // End of the settings object. Do not edit anything below this line.
