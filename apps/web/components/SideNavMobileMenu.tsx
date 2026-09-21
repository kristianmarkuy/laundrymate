"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import LMlogo from "@/public/images/logo.png";

interface SideNavMobileMenuProps {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

export default function SideNavMobileMenu({ open, onClose, children }: SideNavMobileMenuProps) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button
            type="button"
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-black/40 border-0 cursor-default md:hidden"
            aria-label="Close menu"
            onClick={onClose}
          />

          <motion.div
            key="drawer"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "tween", duration: 0.3 }}
            className="fixed left-0 top-0 z-50 w-64 h-full bg-white shadow-lg md:hidden"
          >
            <div className="p-4 border-b">
              <Image src={LMlogo} alt="Laundry Mate Logo" className="mb-2" />
            </div>
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
