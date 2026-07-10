import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

const RegisterPhone = () => {
  const navigate = useNavigate();
  const { updateProfile } = useAuth();
  const [phone, setPhone] = useState("+91 ");

  const formatPhone = (value: string) => {
    // Only allow digits after +91
    const digits = value.replace(/\D/g, "");
    if (digits.length <= 2) return "+91 ";
    const remaining = digits.slice(2, 12);
    if (remaining.length <= 5) return `+91 ${remaining}`;
    return `+91 ${remaining.slice(0, 5)} ${remaining.slice(5)}`;
  };

  const handlePhoneChange = (value: string) => {
    if (!value.startsWith("+91")) {
      setPhone("+91 ");
      return;
    }
    setPhone(formatPhone(value));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = "+" + phone.replace(/\D/g, "");

    // Validate phone number: length must be 13 (including +91)
    if (cleanPhone.length < 13) {
      toast.error("Please enter a valid 10-digit Indian mobile number");
      return;
    }

    try {
      // Save phone number to user's profile mobile_number column
      await updateProfile({ mobile_number: cleanPhone });
      toast.success("Verification code sent to your phone number!");
      // Proceed to the Phone OTP verification screen
      navigate("/verify-phone", { state: { phone: cleanPhone }, replace: true });
    } catch (err: any) {
      toast.error(err.message || "Failed to save phone number");
    }
  };

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col items-center justify-center p-4 sm:p-8 md:p-12 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md bg-transparent sm:bg-card sm:border sm:border-border sm:shadow-sm rounded-3xl p-2 sm:p-8 flex flex-col gap-8 my-auto relative"
      >
        {/* Back arrow */}
        <button
          onClick={() => navigate("/verify-email")}
          className="absolute left-2 top-2 sm:left-6 sm:top-6 w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors text-gray-600"
          aria-label="Go back"
        >
          <ArrowLeft size={20} />
        </button>

        {/* Content */}
        <div className="flex flex-col gap-6 mt-10 sm:mt-6">
          <div className="space-y-3">
            <h1 className="text-3xl font-black text-gray-900 tracking-tight leading-tight">
              2 step authentication
            </h1>
            <p className="text-[15px] text-gray-500 font-body leading-relaxed">
              Kindly enter the phone number you want to register with
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            {/* Input field */}
            <input
              type="tel"
              value={phone}
              onChange={(e) => handlePhoneChange(e.target.value)}
              placeholder="+91 9751326840"
              required
              className="w-full h-14 sm:h-16 px-5 rounded-2xl border border-gray-200 bg-gray-50/50 text-[15px] font-semibold text-gray-800 focus-visible:ring-2 focus-visible:ring-[#5500cb] focus-visible:border-transparent outline-none transition-all"
            />

            {/* Submit button */}
            <button
              type="submit"
              className="w-full bg-[#5500cb] hover:bg-[#4500a8] text-white py-4 rounded-2xl font-bold tracking-wider text-xs sm:text-sm transition-all shadow-lg shadow-purple-600/20 h-12 flex items-center justify-center"
            >
              SEND CODE
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

export default RegisterPhone;
