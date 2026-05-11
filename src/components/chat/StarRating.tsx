import React, { useState } from 'react';
import { Star } from 'lucide-react';
import { motion } from 'framer-motion';

interface Props {
    onSubmit: (rating: number) => void;
}

export const StarRating: React.FC<Props> = ({ onSubmit }) => {
    const [hover, setHover] = useState(0);
    const [selected, setSelected] = useState(0);
    const [submitted, setSubmitted] = useState(false);

    const handleSelect = (val: number) => {
        setSelected(val);
        setSubmitted(true);
        onSubmit(val);
    };

    return (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mt-4 backdrop-blur-md">
            <h4 className="text-sm font-bold text-gray-200 mb-4 text-center">How was your experience with ZEDNY AI?</h4>

            {!submitted ? (
                <div className="flex items-center justify-center gap-3">
                    {[1, 2, 3, 4, 5].map((star) => (
                        <motion.button
                            key={star}
                            whileHover={{ scale: 1.2 }}
                            whileTap={{ scale: 0.9 }}
                            onMouseEnter={() => setHover(star)}
                            onMouseLeave={() => setHover(0)}
                            onClick={() => handleSelect(star)}
                            className="focus:outline-none"
                        >
                            <Star
                                className={`w-8 h-8 transition-colors ${(hover || selected) >= star
                                        ? 'fill-amber-400 text-amber-400'
                                        : 'text-gray-600'
                                    }`}
                            />
                        </motion.button>
                    ))}
                </div>
            ) : (
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-2"
                >
                    <div className="text-green-400 font-bold text-sm mb-1">Thank you for your feedback!</div>
                    <div className="text-xs text-gray-500">Your rating helps us improve our services.</div>
                </motion.div>
            )}
        </div>
    );
};
