import { motion, AnimatePresence } from "framer-motion";
import { RiAlertLine, RiCloseFill } from "react-icons/ri";

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: "danger" | "warning";
}

const ConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  type = "danger",
}: ConfirmDialogProps) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="relative bg-white rounded-xl shadow-xl w-full max-w-md"
          >
            <div className="p-6">
              <div className="flex items-start gap-4">
                <div
                  className={`p-3 rounded-full ${type === "danger" ? "bg-emergency-red/10" : "bg-emergency-yellow/10"}`}
                >
                  <RiAlertLine
                    className={`w-6 h-6 ${type === "danger" ? "text-emergency-red" : "text-yellow-600"}`}
                  />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-navy-950">
                    {title}
                  </h3>
                  <p className="text-sm text-slate-500 mt-1">{message}</p>
                </div>
                <button
                  onClick={onClose}
                  className="p-1 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  <RiCloseFill className="w-5 h-5 text-slate-400" />
                </button>
              </div>

              <div className="flex gap-3 mt-6 justify-end">
                <button onClick={onClose} className="btn-secondary">
                  {cancelText}
                </button>
                <button
                  onClick={() => {
                    onConfirm();
                    onClose();
                  }}
                  className={type === "danger" ? "btn-danger" : "btn-primary"}
                >
                  {confirmText}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ConfirmDialog;
