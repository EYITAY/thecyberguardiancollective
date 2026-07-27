import React from 'react';
import { mockMerchItems } from '../data/mockData';
import { MerchItem } from '../types';
import Button from './Button';
import { ShoppingCartIcon } from '../constants/icons';

const MerchCard: React.FC<{ item: MerchItem }> = ({ item }) => (
    <div className="bg-brand-light-bg border border-brand-border rounded-lg overflow-hidden flex flex-col group">
        <div className="bg-slate-900/50 p-4">
            <img src={item.imageUrl} alt={item.name} className="w-full h-56 object-contain group-hover:scale-105 transition-transform duration-300" />
        </div>
        <div className="p-5 flex flex-col flex-grow">
            <h3 className="font-bold text-white mb-2 flex-grow">{item.name}</h3>
            <p className="text-sm text-slate-400 mb-4">{item.description}</p>
            <div className="flex justify-between items-center mt-auto">
                <p className="text-xl font-bold text-brand-primary">${item.price.toFixed(2)}</p>
                <Button size="sm">
                    <ShoppingCartIcon className="w-4 h-4 mr-2" />
                    Add to Cart
                </Button>
            </div>
        </div>
    </div>
);

const Merch: React.FC = () => {
    return (
        <div className="animate-fade-in-up">
            <header className="text-center mb-12">
                <h1 className="text-4xl font-extrabold text-white">Merchandise</h1>
                <p className="text-slate-400 mt-2">Show your support and spread the word with official gear from The Cyber Guardian Collective.</p>
            </header>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {mockMerchItems.map(item => (
                    <MerchCard key={item.id} item={item} />
                ))}
            </div>
        </div>
    );
};

export default Merch;