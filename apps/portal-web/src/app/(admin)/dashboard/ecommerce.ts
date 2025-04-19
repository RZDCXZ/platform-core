// import { CircleDollarSign, Eraser, Package, Users } from "@repo/ui/icons";

import {
  minusDays,
  minusMinutes,
  minusMonths,
  minusYears,
} from "@repo/ts-utils/helpers";

import type {
  IEcommerceDashboardCounter,
  IEcommerceDashboardMessage,
  IEcommerceDashboardOrder,
  IEcommerceDashboardRevenueDuration,
  IEcommerceDashboardRevenueStat,
  IEcommerceDashboardTopCountry,
  IEcommerceDashboardUserInteraction,
} from "@/app/(admin)/dashboard/ecommerce-types";
import product1Img from "@/assets/images/apps/ecommerce/products/1.jpg";
import product2Img from "@/assets/images/apps/ecommerce/products/2.jpg";
import product3Img from "@/assets/images/apps/ecommerce/products/3.jpg";
import product4Img from "@/assets/images/apps/ecommerce/products/4.jpg";
import avatar1 from "@/assets/images/avatars/1.png";
import avatar2 from "@/assets/images/avatars/2.png";
import avatar3 from "@/assets/images/avatars/3.png";
import avatar4 from "@/assets/images/avatars/4.png";

const dailyOrders = [10, 12, 14, 16, 18, 20, 14, 16, 18, 12];
const dailyRevenues = [15, 24, 21, 28, 30, 40, 22, 32, 34, 20];

export const getEcommerceDashboardCounterData =
  (): IEcommerceDashboardCounter[] => {
    return [
      {
        // icon: CircleDollarSign,
        amount: 587.54,
        title: "Revenue",
        changes: 10.8,
        changesAmount: 112.58,
        inMoney: true,
      },
      {
        // icon: Package,
        amount: 4500,
        title: "Sales",
        changes: 21.2,
        changesAmount: 25,
        inMoney: false,
      },
      {
        // icon: Users,
        amount: 2200,
        title: "Customer",
        changes: -10.2,
        changesAmount: -312,
        inMoney: false,
      },
      {
        // icon: Eraser,
        amount: 112.54,
        title: "Spending",
        changes: 8.5,
        changesAmount: 54.65,
        inMoney: true,
      },
    ];
  };

export const getEcommerceDashboardRevenueStatData = (): Record<
  IEcommerceDashboardRevenueDuration,
  IEcommerceDashboardRevenueStat
> => {
  return {
    day: {
      amount: 541,
      percent: 2.14,
      series: dailyOrders.map((orders, index) => {
        return {
          date: minusDays(10 - index),
          orders,
          revenues: dailyRevenues[index] * (Math.random() + 0.5),
        };
      }),
    },
    month: {
      amount: 1241,
      percent: 4.59,
      series: dailyOrders.map((orders, index) => {
        return {
          date: minusMonths(10 - index),
          orders: orders * 30,
          revenues: dailyRevenues[index] * (Math.random() * 10 + 10),
        };
      }),
    },
    year: {
      amount: 12547,
      percent: 3.24,
      series: dailyOrders.map((orders, index) => {
        return {
          date: minusYears(10 - index),
          orders: orders * 365,
          revenues: dailyRevenues[index] * (Math.random() * 100 + 60),
        };
      }),
    },
  };
};

export const getEcommerceDashboardMessageData =
  (): IEcommerceDashboardMessage[] => {
    return [
      {
        image: avatar1.src,
        name: "Mia Johnson",
        date: minusMinutes(0),
        message: "It's called 'Dreamscape.' A must-watch!",
      },
      {
        image: avatar2.src,
        name: "Ethan Patel",
        date: minusMinutes(100),
        message: "Just got a new book. Excited to start reading.",
      },
      {
        image: avatar3.src,
        name: "Sophia Nguyen",
        date: minusMinutes(200),
        message: "How's your day going?",
      },
      {
        image: avatar4.src,
        name: "Emily Chen",
        date: minusMinutes(300),
        message: "Did you see that amazing sunset yesterday?",
      },
    ];
  };

export const getEcommerceDashboardOrderData =
  (): IEcommerceDashboardOrder[] => {
    return [
      {
        id: 1,
        amount: 99,
        status: "delivered",
        name: "Men's tracking shoes",
        image: product1Img.src,
        date: minusDays(1),
        category: "Fashion",
      },
      {
        id: 2,
        amount: 99,
        status: "on_going",

        name: "Cocooil body oil",
        image: product2Img.src,
        date: minusDays(4),
        category: "Daily Need",
      },
      {
        id: 3,
        amount: 99,
        status: "delivered",
        name: "Freeze air ",
        image: product3Img.src,
        date: minusDays(9),
        category: "Cosmetic",
      },
      {
        id: 4,
        amount: 99,
        status: "cancelled",

        name: "Ladies's shoes",
        image: product4Img.src,
        date: minusDays(3),
        category: "Fashion",
      },
    ];
  };

export const getEcommerceDashboardUserInteractionData =
  (): IEcommerceDashboardUserInteraction[] => {
    return [
      {
        title: "Users",
        amount: "427",
        percent: 3.15,
      },
      {
        title: "Sessions",
        amount: "34",
        percent: -2.78,
      },
      {
        title: "Bounce Rate",
        amount: "40.5%",
        percent: 5.14,
      },
    ];
  };

export const getEcommerceDashboardTopCountriesData =
  (): IEcommerceDashboardTopCountry[] => {
    return [
      {
        name: "Turkey",
        orders: 10,
      },
      {
        name: "Canada",
        orders: 15,
      },
      {
        name: "India",
        orders: 14,
      },
      {
        name: "Netherlands",
        orders: 18,
      },
      {
        name: "Italy",
        orders: 25,
      },
      {
        name: "France",
        orders: 16,
      },
    ];
  };

export const dummyEcommerceDashboardData = {
  getCounters: getEcommerceDashboardCounterData,
  getOrders: getEcommerceDashboardOrderData,
  getRecentMessages: getEcommerceDashboardMessageData,
  getOverviewStats: getEcommerceDashboardRevenueStatData,
  getTopCountries: getEcommerceDashboardTopCountriesData,
  getInteractions: getEcommerceDashboardUserInteractionData,
};
