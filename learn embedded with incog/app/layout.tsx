import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
 title: "Learn Embedded Systems with INCOG",
 description: "A structured engineering academy for embedded systems, C/C++, microcontrollers, STM32, ESP32, Arduino and real-time firmware.",
};
export default function RootLayout({children}:{children:React.ReactNode}) {
 return <html lang="en"><body>{children}</body></html>;
}