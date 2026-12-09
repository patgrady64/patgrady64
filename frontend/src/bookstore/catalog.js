export const BOOKS = [
 {id:'lumen-grove',category:'fiction',title:'Lumen Grove',genre:'Speculative fiction',price:999,sample:'Part 1: System Crash (all seven chapters)',cover:'/bookstore/covers/lumen-grove.jpg',description:'One mistake threatens to cost Dustin Voller everything he has spent years building. As the consequences close in, he must confront the past he has tried to leave behind.'},
 {id:'no-fixed-address',category:'fiction',title:'No Fixed Address',genre:'Crime thriller',price:999,sample:'Chapters 1 and 2',cover:'/bookstore/covers/no-fixed-address.jpg',description:'An extended-stay motel, a desperate driver, and a dangerous conspiracy that threatens the family he is trying to keep.'},
 {id:'method-over-magic',category:'nonfiction',title:'Method Over Magic',genre:'Nonfiction · Recovery workbook',price:1499,sample:'Introduction and Step 1: Evidence',cover:'/bookstore/covers/method-over-magic.jpg',description:'A practical, secular approach to recovery that builds a set of twelve concrete tools around the traditional steps.'},
 {id:'no-clean-hands',category:'fiction',title:'No Clean Hands',genre:'Post-apocalyptic horror · Thriller',cover:'/bookstore/covers/no-clean-hands.jpg',tagline:"The dead remembered fragments. The living forgave nothing.",description:"Five years after the collapse of civilization, the infected begin to regain their minds — but their damaged bodies cannot heal. Former history teacher Arthur Vance wakes to a world he barely recognizes, haunted by fragments of his past. With his body deteriorating, he searches for his daughter inside the fortified city of New Haven.",detail:"Inside the walls, security chief Elena Morales struggles to protect a community terrified of the newly conscious infected while concealing a devastating secret of her own. As tensions rise, Arthur and Elena must confront what it means to be human, whether forgiveness can ever be demanded, and who deserves a place among the living.",coming:true},
 {id:'the-quiet-rebuild',category:'nonfiction',title:'The Quiet Rebuild',subtitle:'The Art of Starting Over',genre:'Nonfiction · Personal growth',cover:'/bookstore/covers/the-quiet-rebuild.jpg',tagline:'A new beginning is built one small decision at a time.',description:'What do you do when life no longer looks the way you imagined? The Quiet Rebuild explores the art of starting over after setbacks, loss and unexpected change. Through stories and practical lessons, it examines how to find direction, rebuild trust in yourself and create a life worth moving toward.',detail:'Each chapter begins with a story of someone facing a turning point, then explores what their experience can teach us about change, resilience and beginning again. Rather than promising an overnight transformation, this book looks at the ordinary decisions and difficult lessons that shape a meaningful new beginning.',coming:true}
];
export const BOOK_CATEGORIES=[
 {id:'fiction',title:'Fiction',description:'Novels, thrillers and speculative stories.'},
 {id:'nonfiction',title:'Nonfiction',description:'Practical books, workbooks and personal growth.'}
];
export function booksByCategory(category){
 const books=BOOKS.filter(book=>book.category===category);
 return {preview:books.filter(book=>!book.coming),upcoming:books.filter(book=>book.coming)};
}
export const BUNDLE={id:'fiction-collection',title:'PGDevHouse Fiction Collection',price:1499};
export const PRODUCTS=[...BOOKS.filter(b=>!b.coming),BUNDLE];
export const money=n=>`$${(n/100).toFixed(2)}`;
export function normalizeCart(items){const ids=new Set(items.filter(i=>PRODUCTS.some(p=>p.id===i)));if(ids.has(BUNDLE.id)||(ids.has('lumen-grove')&&ids.has('no-fixed-address'))){ids.delete('lumen-grove');ids.delete('no-fixed-address');ids.add(BUNDLE.id)}return [...ids]}
