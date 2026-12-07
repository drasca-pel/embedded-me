import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
 title: { default: "Learn Embedded Systems with INCOG", template: "%s · INCOG Engineering Academy" },
 description: "A structured, textbook-style embedded engineering academy covering electronics, digital systems, C/C++, microcontrollers, firmware, real-time systems, sensors and control.",
 applicationName: "INCOG Engineering Academy",
 keywords: ["embedded systems", "electronics", "Arduino", "ESP32", "STM32", "Raspberry Pi Pico", "embedded C", "firmware", "microcontrollers", "engineering"],
 openGraph: { title: "Learn Embedded Systems with INCOG", description: "Understand embedded engineering from electrical foundations to board-level firmware.", type: "website" },
};
export default function RootLayout({children}:{children:React.ReactNode}) {
 return <html lang="en"><body>{children}</body></html>;
}