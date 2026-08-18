import React from 'react';
import { motion } from 'framer-motion';

const BalanceCard = ({ icon: Icon, title, amount, status, accent }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="group rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:border-sky-200 hover:shadow-md lg:hover:-translate-y-1"
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-slate-400">{title}</p>
          <p className="mt-4 text-3xl font-semibold text-slate-900">₹{amount}</p>
        </div>
        <div className={`inline-flex h-14 w-14 items-center justify-center rounded-3xl ${accent} text-white shadow-lg shadow-slate-900/5`}>
          <Icon size={24} />
        </div>
      </div>
      {status && (
        <div className="mt-5 inline-flex items-center gap-2 rounded-3xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-400" />
          {status}
        </div>
      )}
    </motion.div>
  );
};

export default BalanceCard;
