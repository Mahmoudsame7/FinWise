export  type Transaction = {
    id:string
    amount: number;
    category: {id:number,title:string};
    title: string;
    type: string;
    transactionTime: string;
    note?: string;
    // The API may send the account as an id, an object, or not at all.
    accountId?: string;
    account?: {id:string, name?:string};
}




export type NotificationType = {
  id: string;
  title: string;
  msg: string;
  transaction?: Transaction;
  type:string
};