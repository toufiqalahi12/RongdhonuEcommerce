export default function Footer() {
  return (
    <footer className="bg-slate-900 text-gray-300 py-8 mt-16">
      <div className="max-w-7xl mx-auto px-6 text-center">
        <h3 className="text-xl font-bold text-[#f85606] mb-2">Nice Product</h3>
        <p className="text-sm mb-4">আপনার বিশ্বস্ত অনলাইন শপিং প্ল্যাটফর্ম — সেরা মানের পণ্য সাশ্রয়ী মূল্যে।</p>
        <p className="text-xs text-gray-500">&copy; {new Date().getFullYear()} Nice Product. All rights reserved.</p>
      </div>
    </footer>
  );
}
