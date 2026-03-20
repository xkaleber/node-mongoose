const connect = require("./db");


const runDatabaseQueries = async () => {
  
  const db = await connect();
  const movies = db.collection('movies');


  // Run this query, should get top 5 best rated movies on IMDB
  const topMovies = await movies.find({ "imdb.rating": { $gt: 8.0 } })
    .project({ title: 1, year: 1, "imdb.rating": 1 })
    .sort({ "imdb.rating": -1 })
    .limit(5)
    .toArray();

  console.log('Top Rated Movies:', topMovies);


  // CREATE //

  // Insert a New Document into the Users Collection: Practice adding a new user document to the users collection. Include fields name and email.
  const users = db.collection('users');
  const newUser = { name: 'Kaleb Berhane', email: 'kaleb.berhane@example.com' };
  const result = await users.insertOne(newUser);

  console.log('Inserted User:', result);

  // Show the newly inserted user document
  const insertedUser = await users.findOne({ _id: result.insertedId });
  console.log('Inserted User Document:', insertedUser);

  // READ //

  // 1.) Find All Movies directed by Christopher Nolan.
  const nolanMovies = await movies.find({ "directors": "Christopher Nolan" })
    .toArray();

  console.log('Movies directed by Christopher Nolan:', nolanMovies);

  // 2.) Find movies that include the genre "Action" and sort (descending) them by year.
  const actionMovies = await movies.find({ genres: "Action" })
    .sort({ year: -1 })
    .toArray();

  console.log('Action Movies sorted by year:', actionMovies);

  // 3.) Find movies with an IMDb rating greater than 8 and return only the title and IMDB information.
  const highlyRatedMovies = await movies.find({ "imdb.rating": { $gt: 8 } })
    .project({ title: 1, "imdb": 1 })
    .toArray();

  console.log('Movies with IMDb rating greater than 8:', highlyRatedMovies);

  // 4.) Find movies that starred both "Tom Hanks" and "Tim Allen".
  const tomHanksTimAllenMovies = await movies.find({ cast: { $all: ["Tom Hanks", "Tim Allen"] } })
    .toArray();

  console.log('Movies starring both Tom Hanks and Tim Allen:', tomHanksTimAllenMovies);

  // 5.) Find movies that starred both and only "Tom Hanks" and "Tim Allen".
  const tomHanksTimAllenOnlyMovies = await movies.find({
    cast: { $all: ["Tom Hanks", "Tim Allen"], $size: 2 }
  }).toArray();

  console.log('Movies starring only Tom Hanks and Tim Allen:', tomHanksTimAllenOnlyMovies);

  // 6.) Find comedy movies that are directed by Steven Spielberg.
  const spielbergComedyMovies = await movies.find({
    genres: "Comedy",
    directors: "Steven Spielberg"
  }).toArray();

  console.log('Comedy movies directed by Steven Spielberg:', spielbergComedyMovies);


  // UPDATE //

  // 1.) Add a new field "available_on" with the value "Sflix" to "The Matrix".
  const updateResult = await movies.updateOne(
    { title: "The Matrix" },
    { $set: { available_on: "Sflix" } } // $set is used to add the new field "available_on" with the specified value to the document that matches the title "The Matrix"
  );

  console.log('Update Result for The Matrix:', updateResult);

  // 2.) Increment the metacritic of "The Matrix" by 1.
  const incrementResult = await movies.updateOne(
    { title: "The Matrix" },
    { $inc: { metacritic: 1 } } // $inc is used to increment the value of the metacritic field by the specified amount
  );

  console.log('Increment Result for The Matrix:', incrementResult);

  // 3.) Add a new genre "Gen Z" to all movies released in the year 1997.
  const addGenreResult = await movies.updateMany(
    { year: 1997 },
    { $addToSet: { genres: "Gen Z" } } // $addToSet is used to add the genre only if it doesn't already exist in the genres array
  );

  console.log('Add Genre Result for movies released in 1997:', addGenreResult);

  // 4.) Increase IMDb rating by 1 for all movies with a rating less than 5.
  const increaseRatingResult = await movies.updateMany(
    { "imdb.rating": { $lt: 5 } },
    { $inc: { "imdb.rating": 1 } } // $inc is used to increment the value of the imdb.rating field by the specified amount
  );

  console.log('Increase IMDb rating result for movies with rating less than 5:', increaseRatingResult);


  // DELETE //

  // 1.) Delete a comment with a specific ID.
  const commentIdToDelete = "some_comment_id"; // Replace with actual comment ID
  const deleteCommentResult = await movies.updateOne(
    { "comments._id": commentIdToDelete },
    { $pull: { comments: { _id: commentIdToDelete } } } // $pull is used to remove the comment with the specified ID from the comments array
  );

  console.log('Delete Comment Result:', deleteCommentResult);

  // 2.) Delete all comments made for "The Matrix".
  const deleteCommentsResult = await movies.updateOne(
    { title: "The Matrix" },
    { $set: { comments: [] } } // $set is used to replace the comments array with an empty array
  );

  console.log('Delete Comments Result for The Matrix:', deleteCommentsResult);

  // 3.) Delete all movies that do not have any genres.
  const deleteMoviesWithoutGenresResult = await movies.deleteMany(
    { genres: { $exists: true, $size: 0 } } // $exists checks if the genres field exists, and $size checks if the genres array is empty
  );

  console.log('Delete Movies without Genres Result:', deleteMoviesWithoutGenresResult);


  // AGGREGATE //

  // 1.) Aggregate movies to count how many were released each year and display from the earliest year to the latest.
  const moviesByYear = await movies.aggregate([
    { $group: { _id: "$year", count: { $sum: 1 } } },
    { $sort: { _id: 1 } }
  ]).toArray();

  console.log('Number of movies released each year:', moviesByYear);

  // 2.) Calculate the average IMDb rating for movies grouped by director and display from highest to lowest.
  const averageRatingByDirector = await movies.aggregate([
    { $unwind: "$directors" }, // Unwind is used to deconstruct the directors array, creating a separate document for each director
    { $group: { _id: "$directors", averageRating: { $avg: "$imdb.rating" } } },
    { $sort: { averageRating: -1 } }
  ]).toArray();

  console.log('Average IMDb rating by director:', averageRatingByDirector);

  process.exit(0);
};

runDatabaseQueries();