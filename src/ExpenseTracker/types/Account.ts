export  enum AccountType {
    CASH = "cash",
    BANK_ACCOUNT = "bank_account",
}

export  type Account = {
    id: string,
    name: string,
    type: AccountType,
    initialBalance:number,
    balance:number
}


export enum TransactionType {
    INCOME = "income",
    EXPENSE = "expense",
}

export enum TransactionPeriod {
  DAILY = 'daily',
  WEEKLY = 'weekly',
  MONTHLY = 'monthly',
}